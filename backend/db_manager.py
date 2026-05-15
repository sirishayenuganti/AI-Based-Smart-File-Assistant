#!/usr/bin/env python3
"""
Simple database manager for user operations
"""

import sqlite3
import sys

DATABASE = 'users.db'

def connect_db():
    """Connect to database"""
    return sqlite3.connect(DATABASE)

def show_all_users():
    """Display all users"""
    conn = connect_db()
    cursor = conn.cursor()
    
    cursor.execute('SELECT id, first_name, last_name, email, created_at FROM users')
    users = cursor.fetchall()
    
    print("\n📋 All Users:")
    print("-" * 80)
    print(f"{'ID':<5} {'First Name':<15} {'Last Name':<15} {'Email':<25} {'Created':<15}")
    print("-" * 80)
    
    for user in users:
        print(f"{user[0]:<5} {user[1]:<15} {user[2]:<15} {user[3]:<25} {str(user[4])[:10]:<15}")
    
    print(f"\nTotal users: {len(users)}")
    conn.close()

def delete_user_by_id(user_id):
    """Delete user by ID"""
    conn = connect_db()
    cursor = conn.cursor()
    
    # Check if user exists
    cursor.execute('SELECT first_name, last_name, email FROM users WHERE id = ?', (user_id,))
    user = cursor.fetchone()
    
    if not user:
        print(f"❌ User with ID {user_id} not found!")
        conn.close()
        return
    
    print(f"🔍 Found user: {user[0]} {user[1]} ({user[2]})")
    confirm = input(f"⚠️  Are you sure you want to delete this user? (yes/no): ")
    
    if confirm.lower() == 'yes':
        cursor.execute('DELETE FROM users WHERE id = ?', (user_id,))
        conn.commit()
        print(f"✅ User with ID {user_id} deleted successfully!")
    else:
        print("❌ Deletion cancelled.")
    
    conn.close()

def delete_user_by_email(email):
    """Delete user by email"""
    conn = connect_db()
    cursor = conn.cursor()
    
    # Check if user exists
    cursor.execute('SELECT id, first_name, last_name FROM users WHERE email = ?', (email,))
    user = cursor.fetchone()
    
    if not user:
        print(f"❌ User with email {email} not found!")
        conn.close()
        return
    
    print(f"🔍 Found user: {user[1]} {user[2]} (ID: {user[0]})")
    confirm = input(f"⚠️  Are you sure you want to delete this user? (yes/no): ")
    
    if confirm.lower() == 'yes':
        cursor.execute('DELETE FROM users WHERE email = ?', (email,))
        conn.commit()
        print(f"✅ User {email} deleted successfully!")
    else:
        print("❌ Deletion cancelled.")
    
    conn.close()

def count_users():
    """Count total users"""
    conn = connect_db()
    cursor = conn.cursor()
    
    cursor.execute('SELECT COUNT(*) FROM users')
    count = cursor.fetchone()[0]
    
    print(f"👥 Total users in database: {count}")
    conn.close()

def reset_auto_increment():
    """Reset auto-increment counter to start from 1"""
    conn = connect_db()
    cursor = conn.cursor()
    
    # Check if table is empty
    cursor.execute('SELECT COUNT(*) FROM users')
    count = cursor.fetchone()[0]
    
    if count > 0:
        print(f"❌ Cannot reset auto-increment! Table has {count} users.")
        print("   Delete all users first, then reset the counter.")
        conn.close()
        return
    
    print("🔄 Resetting auto-increment counter...")
    
    # Reset the sqlite_sequence table
    cursor.execute("DELETE FROM sqlite_sequence WHERE name='users'")
    conn.commit()
    
    print("✅ Auto-increment counter reset! Next user will have ID = 1")
    conn.close()

def delete_all_users():
    """Delete all users from the table"""
    conn = connect_db()
    cursor = conn.cursor()
    
    # Count users first
    cursor.execute('SELECT COUNT(*) FROM users')
    count = cursor.fetchone()[0]
    
    if count == 0:
        print("ℹ️  Table is already empty!")
        conn.close()
        return
    
    print(f"⚠️  WARNING: This will delete ALL {count} users from the database!")
    confirm = input("Are you absolutely sure? Type 'DELETE ALL' to confirm: ")
    
    if confirm == 'DELETE ALL':
        cursor.execute('DELETE FROM users')
        conn.commit()
        print(f"✅ All {count} users deleted successfully!")
        
        # Ask if they want to reset auto-increment
        reset_confirm = input("🔄 Reset ID counter to start from 1? (yes/no): ")
        if reset_confirm.lower() == 'yes':
            cursor.execute("DELETE FROM sqlite_sequence WHERE name='users'")
            conn.commit()
            print("✅ ID counter reset! Next user will have ID = 1")
    else:
        print("❌ Deletion cancelled.")
    
    conn.close()

def main():
    """Main menu"""
    while True:
        print("\n" + "="*50)
        print("🗃️  SQLite User Database Manager")
        print("="*50)
        print("1. Show all users")
        print("2. Delete user by ID")
        print("3. Delete user by email")
        print("4. Count users")
        print("5. Delete ALL users")
        print("6. Reset ID counter (only when table is empty)")
        print("7. Exit")
        print("-"*50)
        
        choice = input("Enter your choice (1-7): ").strip()
        
        if choice == '1':
            show_all_users()
        elif choice == '2':
            try:
                user_id = int(input("Enter user ID to delete: "))
                delete_user_by_id(user_id)
            except ValueError:
                print("❌ Please enter a valid number!")
        elif choice == '3':
            email = input("Enter email to delete: ").strip()
            if email:
                delete_user_by_email(email)
            else:
                print("❌ Please enter a valid email!")
        elif choice == '4':
            count_users()
        elif choice == '5':
            delete_all_users()
        elif choice == '6':
            reset_auto_increment()
        elif choice == '7':
            print("👋 Goodbye!")
            break
        else:
            print("❌ Invalid choice! Please enter 1-7.")

if __name__ == '__main__':
    try:
        main()
    except KeyboardInterrupt:
        print("\n\n👋 Goodbye!")
    except Exception as e:
        print(f"❌ Error: {e}")