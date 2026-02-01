"""initial schema

Revision ID: 001
Revises:
Create Date: 2026-01-31

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision = '001'
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    # Create users table
    op.create_table(
        'users',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('email', sa.String(length=255), nullable=False),
        sa.Column('hashed_password', sa.String(length=255), nullable=False),
        sa.Column('full_name', sa.String(length=255), nullable=False),
        sa.Column('role', sa.Enum('admin', 'parent', name='userrole'), nullable=False),
        sa.Column('is_active', sa.Boolean(), nullable=False),
        sa.Column('is_verified', sa.Boolean(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=True),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_users_id'), 'users', ['id'], unique=False)
    op.create_index(op.f('ix_users_email'), 'users', ['email'], unique=True)
    op.create_index('ix_users_role_active', 'users', ['role', 'is_active'], unique=False)

    # Create students table
    op.create_table(
        'students',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('student_name', sa.String(length=255), nullable=False),
        sa.Column('roll_number', sa.String(length=50), nullable=False),
        sa.Column('class_grade', sa.String(length=20), nullable=False),
        sa.Column('section', sa.String(length=10), nullable=True),
        sa.Column('date_of_birth', sa.Date(), nullable=False),
        sa.Column('parent_id', sa.Integer(), nullable=False),
        sa.Column('is_active', sa.Boolean(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=True),
        sa.ForeignKeyConstraint(['parent_id'], ['users.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_students_id'), 'students', ['id'], unique=False)
    op.create_index(op.f('ix_students_roll_number'), 'students', ['roll_number'], unique=True)
    op.create_index(op.f('ix_students_parent_id'), 'students', ['parent_id'], unique=False)
    op.create_index('ix_students_class_section', 'students', ['class_grade', 'section'], unique=False)

    # Create fee_structures table
    op.create_table(
        'fee_structures',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('fee_name', sa.String(length=255), nullable=False),
        sa.Column('fee_type', sa.Enum('tuition', 'transport', 'library', 'sports', 'misc', name='feetype'), nullable=False),
        sa.Column('class_grade', sa.String(length=20), nullable=False),
        sa.Column('amount', sa.Numeric(precision=10, scale=2), nullable=False),
        sa.Column('academic_term', sa.String(length=50), nullable=False),
        sa.Column('due_date', sa.Date(), nullable=False),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('created_by', sa.Integer(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=True),
        sa.CheckConstraint('amount > 0', name='check_amount_positive'),
        sa.ForeignKeyConstraint(['created_by'], ['users.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_fee_structures_id'), 'fee_structures', ['id'], unique=False)
    op.create_index(op.f('ix_fee_structures_class_grade'), 'fee_structures', ['class_grade'], unique=False)
    op.create_index('ix_fee_structures_class_term', 'fee_structures', ['class_grade', 'academic_term'], unique=False)
    op.create_index('ix_fee_structures_type', 'fee_structures', ['fee_type'], unique=False)
    op.create_index('ix_fee_structures_created_by', 'fee_structures', ['created_by'], unique=False)

    # Create fee_records table
    op.create_table(
        'fee_records',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('student_id', sa.Integer(), nullable=False),
        sa.Column('fee_structure_id', sa.Integer(), nullable=False),
        sa.Column('amount_due', sa.Numeric(precision=10, scale=2), nullable=False),
        sa.Column('amount_paid', sa.Numeric(precision=10, scale=2), nullable=False),
        sa.Column('payment_status', sa.Enum('pending', 'paid', 'overdue', 'partial', name='paymentstatus'), nullable=False),
        sa.Column('due_date', sa.Date(), nullable=False),
        sa.Column('paid_date', sa.Date(), nullable=True),
        sa.Column('payment_method', sa.Enum('cash', 'bank_transfer', 'cheque', 'online', name='paymentmethod'), nullable=True),
        sa.Column('transaction_reference', sa.String(length=100), nullable=True),
        sa.Column('remarks', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=True),
        sa.CheckConstraint('amount_due > 0', name='check_amount_due_positive'),
        sa.CheckConstraint('amount_paid >= 0', name='check_amount_paid_non_negative'),
        sa.CheckConstraint('amount_paid <= amount_due', name='check_amount_paid_not_exceeds_due'),
        sa.ForeignKeyConstraint(['student_id'], ['students.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['fee_structure_id'], ['fee_structures.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('student_id', 'fee_structure_id', name='uq_student_fee_structure')
    )
    op.create_index(op.f('ix_fee_records_id'), 'fee_records', ['id'], unique=False)
    op.create_index(op.f('ix_fee_records_student_id'), 'fee_records', ['student_id'], unique=False)
    op.create_index(op.f('ix_fee_records_fee_structure_id'), 'fee_records', ['fee_structure_id'], unique=False)
    op.create_index(op.f('ix_fee_records_due_date'), 'fee_records', ['due_date'], unique=False)
    op.create_index('ix_fee_records_student_status', 'fee_records', ['student_id', 'payment_status'], unique=False)
    op.create_index('ix_fee_records_due_date_status', 'fee_records', ['due_date', 'payment_status'], unique=False)

    # Create payment_history table
    op.create_table(
        'payment_history',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('fee_record_id', sa.Integer(), nullable=False),
        sa.Column('amount_paid', sa.Numeric(precision=10, scale=2), nullable=False),
        sa.Column('payment_date', sa.Date(), server_default=sa.text('CURRENT_DATE'), nullable=False),
        sa.Column('payment_method', sa.Enum('cash', 'bank_transfer', 'cheque', 'online', name='paymentmethod'), nullable=False),
        sa.Column('transaction_reference', sa.String(length=100), nullable=True),
        sa.Column('received_by', sa.Integer(), nullable=False),
        sa.Column('receipt_number', sa.String(length=50), nullable=False),
        sa.Column('remarks', sa.Text(), nullable=True),
        sa.Column('created_at', sa.Date(), server_default=sa.text('CURRENT_DATE'), nullable=False),
        sa.CheckConstraint('amount_paid > 0', name='check_payment_amount_positive'),
        sa.ForeignKeyConstraint(['fee_record_id'], ['fee_records.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['received_by'], ['users.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_payment_history_id'), 'payment_history', ['id'], unique=False)
    op.create_index(op.f('ix_payment_history_fee_record_id'), 'payment_history', ['fee_record_id'], unique=False)
    op.create_index('ix_payment_history_receipt_number', 'payment_history', ['receipt_number'], unique=True)
    op.create_index('ix_payment_history_payment_date', 'payment_history', ['payment_date'], unique=False)
    op.create_index('ix_payment_history_received_by', 'payment_history', ['received_by'], unique=False)


def downgrade() -> None:
    # Drop tables in reverse order
    op.drop_index('ix_payment_history_received_by', table_name='payment_history')
    op.drop_index('ix_payment_history_payment_date', table_name='payment_history')
    op.drop_index('ix_payment_history_receipt_number', table_name='payment_history')
    op.drop_index(op.f('ix_payment_history_fee_record_id'), table_name='payment_history')
    op.drop_index(op.f('ix_payment_history_id'), table_name='payment_history')
    op.drop_table('payment_history')

    op.drop_index('ix_fee_records_due_date_status', table_name='fee_records')
    op.drop_index('ix_fee_records_student_status', table_name='fee_records')
    op.drop_index(op.f('ix_fee_records_due_date'), table_name='fee_records')
    op.drop_index(op.f('ix_fee_records_fee_structure_id'), table_name='fee_records')
    op.drop_index(op.f('ix_fee_records_student_id'), table_name='fee_records')
    op.drop_index(op.f('ix_fee_records_id'), table_name='fee_records')
    op.drop_table('fee_records')

    op.drop_index('ix_fee_structures_created_by', table_name='fee_structures')
    op.drop_index('ix_fee_structures_type', table_name='fee_structures')
    op.drop_index('ix_fee_structures_class_term', table_name='fee_structures')
    op.drop_index(op.f('ix_fee_structures_class_grade'), table_name='fee_structures')
    op.drop_index(op.f('ix_fee_structures_id'), table_name='fee_structures')
    op.drop_table('fee_structures')

    op.drop_index('ix_students_class_section', table_name='students')
    op.drop_index(op.f('ix_students_parent_id'), table_name='students')
    op.drop_index(op.f('ix_students_roll_number'), table_name='students')
    op.drop_index(op.f('ix_students_id'), table_name='students')
    op.drop_table('students')

    op.drop_index('ix_users_role_active', table_name='users')
    op.drop_index(op.f('ix_users_email'), table_name='users')
    op.drop_index(op.f('ix_users_id'), table_name='users')
    op.drop_table('users')

    # Drop enums
    op.execute('DROP TYPE IF EXISTS paymentmethod')
    op.execute('DROP TYPE IF EXISTS paymentstatus')
    op.execute('DROP TYPE IF EXISTS feetype')
    op.execute('DROP TYPE IF EXISTS userrole')
