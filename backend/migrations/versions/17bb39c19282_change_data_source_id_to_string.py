"""change-data-source-id-to-string

Revision ID: 17bb39c19282
Revises: 6c9e950857da
Create Date: 2026-10-14 18:15:26.525722

"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = '17bb39c19282'
down_revision = '6c9e950857da'
branch_labels = None
depends_on = None


def upgrade():
    with op.batch_alter_table("data_element", schema=None) as batch_op:
        batch_op.drop_column("data_source_id")
        batch_op.add_column(
            sa.Column("data_source_id", sa.String(length=100), nullable=True)
        )


def downgrade():
    with op.batch_alter_table("data_element", schema=None) as batch_op:
        batch_op.drop_column("data_source_id")
        batch_op.add_column(
            sa.Column("data_source_id", sa.Integer(), nullable=True)
        )

    # ### end Alembic commands ###
