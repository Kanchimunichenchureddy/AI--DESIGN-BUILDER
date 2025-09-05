"""Initial database schema

Revision ID: 001_initial
Revises: 
Create Date: 2025-09-04 10:00:00.000000

"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = '001_initial'
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    # Create tenants table
    op.create_table('tenants',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('name', sa.String(length=255), nullable=False),
        sa.Column('subdomain', sa.String(length=100), nullable=False),
        sa.Column('domain', sa.String(length=255), nullable=True),
        sa.Column('api_key', sa.String(length=100), nullable=False),
        sa.Column('is_active', sa.Boolean(), nullable=True, default=True),
        sa.Column('plan', sa.String(length=50), nullable=False, default='free'),
        sa.Column('max_apps', sa.Integer(), nullable=True, default=5),
        sa.Column('max_users', sa.Integer(), nullable=True, default=10),
        sa.Column('max_storage_gb', sa.Integer(), nullable=True, default=1),
        sa.Column('logo_url', sa.String(length=500), nullable=True),
        sa.Column('primary_color', sa.String(length=7), nullable=True, default='#3B82F6'),
        sa.Column('secondary_color', sa.String(length=7), nullable=True, default='#1F2937'),
        sa.Column('settings', sa.JSON(), nullable=True),
        sa.Column('contact_email', sa.String(length=255), nullable=True),
        sa.Column('contact_phone', sa.String(length=20), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=True),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_tenants_api_key'), 'tenants', ['api_key'], unique=True)
    op.create_index(op.f('ix_tenants_id'), 'tenants', ['id'], unique=False)
    op.create_index(op.f('ix_tenants_subdomain'), 'tenants', ['subdomain'], unique=True)
    
    # Create users table
    op.create_table('users',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('email', sa.String(length=255), nullable=False),
        sa.Column('hashed_password', sa.String(length=255), nullable=False),
        sa.Column('full_name', sa.String(length=255), nullable=True),
        sa.Column('is_active', sa.Boolean(), nullable=True, default=True),
        sa.Column('is_verified', sa.Boolean(), nullable=True, default=False),
        sa.Column('is_superuser', sa.Boolean(), nullable=True, default=False),
        sa.Column('tenant_id', sa.Integer(), nullable=False),
        sa.Column('role', sa.String(length=50), nullable=False, default='user'),
        sa.Column('avatar_url', sa.String(length=500), nullable=True),
        sa.Column('phone', sa.String(length=20), nullable=True),
        sa.Column('bio', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('last_login', sa.DateTime(timezone=True), nullable=True),
        sa.ForeignKeyConstraint(['tenant_id'], ['tenants.id'], ),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_users_email'), 'users', ['email'], unique=True)
    op.create_index(op.f('ix_users_id'), 'users', ['id'], unique=False)
    op.create_index(op.f('ix_users_tenant_id'), 'users', ['tenant_id'], unique=False)
    
    # Create applications table
    op.create_table('applications',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('name', sa.String(length=255), nullable=False),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('app_type', sa.Enum('WEB_APP', 'MOBILE_APP', 'API', 'DASHBOARD', 'LANDING_PAGE', 'ECOMMERCE', 'BLOG', 'CUSTOM', name='apptype'), nullable=False, default='WEB_APP'),
        sa.Column('status', sa.Enum('DRAFT', 'BUILDING', 'DEPLOYED', 'FAILED', 'ARCHIVED', name='appstatus'), nullable=False, default='DRAFT'),
        sa.Column('tenant_id', sa.Integer(), nullable=False),
        sa.Column('creator_id', sa.Integer(), nullable=False),
        sa.Column('config', sa.JSON(), nullable=True),
        sa.Column('components', sa.JSON(), nullable=True),
        sa.Column('theme', sa.JSON(), nullable=True),
        sa.Column('slug', sa.String(length=100), nullable=True),
        sa.Column('domain', sa.String(length=255), nullable=True),
        sa.Column('is_public', sa.Boolean(), nullable=True, default=False),
        sa.Column('export_url', sa.String(length=500), nullable=True),
        sa.Column('share_token', sa.String(length=100), nullable=True),
        sa.Column('view_count', sa.Integer(), nullable=True, default=0),
        sa.Column('last_accessed', sa.DateTime(timezone=True), nullable=True),
        sa.Column('ai_prompt', sa.Text(), nullable=True),
        sa.Column('generation_model', sa.String(length=50), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('deployed_at', sa.DateTime(timezone=True), nullable=True),
        sa.ForeignKeyConstraint(['creator_id'], ['users.id'], ),
        sa.ForeignKeyConstraint(['tenant_id'], ['tenants.id'], ),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_applications_creator_id'), 'applications', ['creator_id'], unique=False)
    op.create_index(op.f('ix_applications_id'), 'applications', ['id'], unique=False)
    op.create_index(op.f('ix_applications_share_token'), 'applications', ['share_token'], unique=False)
    op.create_index(op.f('ix_applications_slug'), 'applications', ['slug'], unique=False)
    op.create_index(op.f('ix_applications_tenant_id'), 'applications', ['tenant_id'], unique=False)
    
    # Create components table
    op.create_table('components',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('name', sa.String(length=255), nullable=False),
        sa.Column('type', sa.Enum('CONTAINER', 'GRID', 'FLEX', 'NAVBAR', 'SIDEBAR', 'BREADCRUMB', 'MENU', 'TEXT_INPUT', 'TEXTAREA', 'SELECT', 'CHECKBOX', 'RADIO', 'FILE_UPLOAD', 'DATE_PICKER', 'TEXT', 'HEADING', 'IMAGE', 'VIDEO', 'CHART', 'TABLE', 'LIST', 'CARD', 'BUTTON', 'LINK', 'MODAL', 'TAB', 'ACCORDION', 'MAP', 'CALENDAR', 'CAROUSEL', 'FORM', 'CUSTOM', name='componenttype'), nullable=False),
        sa.Column('app_id', sa.Integer(), nullable=False),
        sa.Column('parent_id', sa.Integer(), nullable=True),
        sa.Column('position_x', sa.Float(), nullable=True, default=0),
        sa.Column('position_y', sa.Float(), nullable=True, default=0),
        sa.Column('width', sa.Float(), nullable=True, default=100),
        sa.Column('height', sa.Float(), nullable=True, default=50),
        sa.Column('z_index', sa.Integer(), nullable=True, default=0),
        sa.Column('order', sa.Integer(), nullable=True, default=0),
        sa.Column('props', sa.JSON(), nullable=True),
        sa.Column('styles', sa.JSON(), nullable=True),
        sa.Column('events', sa.JSON(), nullable=True),
        sa.Column('responsive_config', sa.JSON(), nullable=True),
        sa.Column('is_visible', sa.Boolean(), nullable=True, default=True),
        sa.Column('is_locked', sa.Boolean(), nullable=True, default=False),
        sa.Column('ai_generated', sa.Boolean(), nullable=True, default=False),
        sa.Column('ai_prompt', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=True),
        sa.ForeignKeyConstraint(['app_id'], ['applications.id'], ),
        sa.ForeignKeyConstraint(['parent_id'], ['components.id'], ),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_components_app_id'), 'components', ['app_id'], unique=False)
    op.create_index(op.f('ix_components_id'), 'components', ['id'], unique=False)
    op.create_index(op.f('ix_components_parent_id'), 'components', ['parent_id'], unique=False)
    
    # Create workflows table
    op.create_table('workflows',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('name', sa.String(length=255), nullable=False),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('tenant_id', sa.Integer(), nullable=False),
        sa.Column('app_id', sa.Integer(), nullable=True),
        sa.Column('trigger_type', sa.Enum('MANUAL', 'WEBHOOK', 'SCHEDULE', 'EVENT', 'API_CALL', name='workflowtrigger'), nullable=False, default='MANUAL'),
        sa.Column('status', sa.Enum('DRAFT', 'ACTIVE', 'PAUSED', 'STOPPED', 'ERROR', name='workflowstatus'), nullable=False, default='DRAFT'),
        sa.Column('n8n_workflow_id', sa.String(length=100), nullable=True),
        sa.Column('webhook_url', sa.String(length=500), nullable=True),
        sa.Column('definition', sa.JSON(), nullable=True),
        sa.Column('variables', sa.JSON(), nullable=True),
        sa.Column('timeout_minutes', sa.Integer(), nullable=True, default=30),
        sa.Column('retry_attempts', sa.Integer(), nullable=True, default=3),
        sa.Column('execution_count', sa.Integer(), nullable=True, default=0),
        sa.Column('success_count', sa.Integer(), nullable=True, default=0),
        sa.Column('error_count', sa.Integer(), nullable=True, default=0),
        sa.Column('last_execution', sa.DateTime(timezone=True), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=True),
        sa.ForeignKeyConstraint(['app_id'], ['applications.id'], ),
        sa.ForeignKeyConstraint(['tenant_id'], ['tenants.id'], ),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_workflows_id'), 'workflows', ['id'], unique=False)
    op.create_index(op.f('ix_workflows_n8n_workflow_id'), 'workflows', ['n8n_workflow_id'], unique=False)
    op.create_index(op.f('ix_workflows_tenant_id'), 'workflows', ['tenant_id'], unique=False)
    
    # Create chat_sessions table
    op.create_table('chat_sessions',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('title', sa.String(length=255), nullable=True),
        sa.Column('user_id', sa.Integer(), nullable=False),
        sa.Column('tenant_id', sa.Integer(), nullable=False),
        sa.Column('context_type', sa.String(length=50), nullable=True, default='general'),
        sa.Column('app_id', sa.Integer(), nullable=True),
        sa.Column('model_provider', sa.String(length=50), nullable=True, default='openai'),
        sa.Column('model_name', sa.String(length=100), nullable=True, default='gpt-4'),
        sa.Column('is_active', sa.Boolean(), nullable=True, default=True),
        sa.Column('message_count', sa.Integer(), nullable=True, default=0),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=True),
        sa.ForeignKeyConstraint(['app_id'], ['applications.id'], ),
        sa.ForeignKeyConstraint(['tenant_id'], ['tenants.id'], ),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_chat_sessions_app_id'), 'chat_sessions', ['app_id'], unique=False)
    op.create_index(op.f('ix_chat_sessions_id'), 'chat_sessions', ['id'], unique=False)
    op.create_index(op.f('ix_chat_sessions_tenant_id'), 'chat_sessions', ['tenant_id'], unique=False)
    op.create_index(op.f('ix_chat_sessions_user_id'), 'chat_sessions', ['user_id'], unique=False)
    
    # Create workflow_executions table
    op.create_table('workflow_executions',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('workflow_id', sa.Integer(), nullable=False),
        sa.Column('status', sa.String(length=50), nullable=False),
        sa.Column('trigger_data', sa.JSON(), nullable=True),
        sa.Column('result_data', sa.JSON(), nullable=True),
        sa.Column('error_message', sa.Text(), nullable=True),
        sa.Column('started_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('completed_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('duration_seconds', sa.Integer(), nullable=True),
        sa.Column('n8n_execution_id', sa.String(length=100), nullable=True),
        sa.ForeignKeyConstraint(['workflow_id'], ['workflows.id'], ),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_workflow_executions_id'), 'workflow_executions', ['id'], unique=False)
    op.create_index(op.f('ix_workflow_executions_n8n_execution_id'), 'workflow_executions', ['n8n_execution_id'], unique=False)
    op.create_index(op.f('ix_workflow_executions_workflow_id'), 'workflow_executions', ['workflow_id'], unique=False)
    
    # Create chat_messages table
    op.create_table('chat_messages',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('session_id', sa.Integer(), nullable=False),
        sa.Column('role', sa.Enum('USER', 'ASSISTANT', 'SYSTEM', name='chatrole'), nullable=False),
        sa.Column('content', sa.Text(), nullable=False),
        sa.Column('metadata', sa.JSON(), nullable=True),
        sa.Column('tokens_used', sa.Integer(), nullable=True),
        sa.Column('attachments', sa.JSON(), nullable=True),
        sa.Column('is_processed', sa.Boolean(), nullable=True, default=True),
        sa.Column('error_message', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['session_id'], ['chat_sessions.id'], ),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_chat_messages_id'), 'chat_messages', ['id'], unique=False)
    op.create_index(op.f('ix_chat_messages_session_id'), 'chat_messages', ['session_id'], unique=False)


def downgrade() -> None:
    op.drop_table('chat_messages')
    op.drop_table('workflow_executions')
    op.drop_table('chat_sessions')
    op.drop_table('workflows')
    op.drop_table('components')
    op.drop_table('applications')
    op.drop_table('users')
    op.drop_table('tenants')