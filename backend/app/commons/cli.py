from app.extensions import db
from app.models.dataset import Category, Columns, Dataset, DatasetFiles, DatasetSearch, DatasetTags, Tags
from app.commons.search_repository import CHART_INDEX, add_document, DATASET_INDEX, create_index, delete_index
from app.modules.visualize.models import Chart
import click
from flask.cli import with_appcontext
import uuid
from pathlib import Path
from os import scandir, path
import pyarrow.parquet as arrow
from sqlalchemy import func
from app.models.core import UserTokens, Roles,UserRoles, User, FolderCategory, FolderItem
from datetime import datetime, timedelta, timezone
import secrets
import pandas as pd
from app.utils.dataset_utils import check_datatype

root = Path(__file__).parent.parent

@click.command(name='create-demo-user')
@with_appcontext
def create_demo_user():
    from app.models.core import User, Organisation, TeamUser, Team, OrganisationUser, CustomRole

    # # create two custom roles admin and user
    custom_roles = [
        CustomRole(name="admin"),
        CustomRole(name="user")
    ]
    # check if the roles already exist
    existing_roles = db.session.query(CustomRole).filter(CustomRole.name.in_([role.name for role in custom_roles])).all()
    if existing_roles:
        click.echo("Custom roles already exist")
    else:
        db.session.bulk_save_objects(custom_roles)
        db.session.commit()

    user = User.query.filter_by(username="admin@repository.com").first()
    if not user:
        # create a demo user
        user = User(username="admin@repository.com", password="securepassword", first_name="Demo", last_name="User", email="admin@repository.com")
        user.set_password("securepassword")
        db.session.add(user)
        db.session.commit()

    # create an organisation for the user
    organisation = Organisation(name="Health Commission", created_by=user.id, slug="hmc", uid=str(uuid.uuid4()))
    # check if organisation already exists
    existing_organisation = Organisation.query.filter_by(name=organisation.name).first()
    if existing_organisation:
        organisation = existing_organisation
        click.echo("Organisation already exists")
    else:
        db.session.add(organisation)
        db.session.commit()

    # create a team for the organisation
    team = Team(name="Default", organisation_id=organisation.id, created_by=user.id, slug="default")
    existing_team = Team.query.filter_by(name=team.name, organisation_id=team.organisation_id).first()
    if not existing_team:
        db.session.add(team)
        db.session.commit()
    else:
        team = existing_team

    # create user-organisation mapping
    organisation_user = OrganisationUser(organisation_id=organisation.id, user_id=user.id, created_by=user.id, user_role=CustomRole.query.filter_by(name="admin").first().id)
    # check if the mapping already exists
    existing_mapping = db.session.query(OrganisationUser).filter_by(organisation_id=organisation.id, user_id=user.id).first()
    if not existing_mapping:
        db.session.add(organisation_user)
        db.session.commit()

    # create user-team mapping
    team_user = TeamUser(team_id=team.id, user_id=user.id, created_by=user.id, user_role=CustomRole.query.filter_by(name="admin").first().id)
    # check if the mapping already exists
    existing_team_user = db.session.query(TeamUser).filter_by(team_id=team.id, user_id=user.id).first()
    if not existing_team_user:
        db.session.add(team_user)
        db.session.commit()

    # check if the user already has a token
    existing_token = UserTokens.query.filter_by(user_id=user.id).first()
    if not existing_token:
        # create a token for the user
        token = secrets.token_hex(32)
        user_token = UserTokens(user_id=user.id, token=token)
        user_token.expires_at = datetime.now(timezone.utc) + timedelta(days=30)  # Set expiration date
        user_token.created_at = datetime.now(timezone.utc)
        user_token.updated_at = datetime.now(timezone.utc)
        db.session.add(user_token)
        db.session.commit()

    # create admin and user roles
    roles = [{
        "name": "admin",
        "description": "Admin role"
    }, {
        "name": "user",
        "description": "User role"
    }]
    for role in roles:
        existing_role = Roles.query.filter_by(name=role["name"]).first()
        if existing_role:
            click.echo(f"Role {role['name']} already exists")
            continue
        new_role = Roles(name=role["name"], description=role["description"], created_at=datetime.now(timezone.utc), updated_at=datetime.now(timezone.utc))
        db.session.add(new_role)
        db.session.commit()

    # assign the user to the admin role
    role = Roles.query.filter_by(name="admin").first()
    # check if the user_role already exists
    existing_user_role = db.session.query(UserRoles).filter_by(user_id=user.id, role_id=role.id).first()
    if not existing_user_role:
        user_role = UserRoles(user_id=user.id, role_id=role.id, created_at=datetime.now(timezone.utc), updated_at=datetime.now(timezone.utc))
        db.session.add(user_role)
        db.session.commit()

    click.echo("Demo user created")


@click.command(name='drop-all-tables')
@with_appcontext
def drop_all_tables():
    # drop all data from the tables
    db.session.remove()
    click.echo("All tables dropped")


# @click.command(name='create-tables')
# @with_appcontext
# def create_tables():
#     # create all tables
#     db.create_all()
#     click.echo("All tables created")

@click.command(name='create-metadata')
@with_appcontext
def create_metadata():
    from app.models.dataset import  Category, DataType


    category_list = [
        "Government & Public Administration",
        "Health & Life Sciences",
        "Education & Research",
        "Finance & Banking",
        "Manufacturing & Industry",
        "Energy & Utilities",
        "Transportation & Logistics",
        "Urban Planning & Infrastructure",
        "Retail & Consumer Goods",
        "Agriculture & Environment",
        "IT & Telecommunications",
        "Business, Trade & Commerce",
        "Real Estate & Housing",
        "Media & Communications",
        "Tourism, Culture & Recreation",
        "Environment, Climate & Natural Resources",
        "Law, Justice & Security",
        "Social Services & Community Development",
        "Other"
    ]
    category_list = ["Demographic", "Health", "Economic", "Agriculture", "Financial", "Other"]
    for category in category_list:
        # check if the category exists
        existing_category = Category.query.filter_by(name=category).first()
        if existing_category:
            click.echo(f"Category {category} already exists")
            continue
        new_category = Category(name=category)
        db.session.add(new_category)
        db.session.commit()
    # check if the category exists
    category = Category.query.filter_by(name="Clinical").first()
    if not category:
        # create a sample category
        category = Category(name="Clinical")
        db.session.add(category)
        db.session.commit()


    # check if the dataset exists

    data_types = [
        {'value': 'bool', 'label': 'Boolean'},
        {'value': 'int', 'label': 'Integer'},
        {'value': 'float', 'label': 'Float'},
        {'value': 'date', 'label': 'Date'},
        {'value': 'time', 'label': 'Time'},
        {'value': 'datetime', 'label': 'Datetime'},
        {'value': 'binary', 'label': 'Binary'},
        {'value': 'json', 'label': 'JSON'},
        {'value': 'string', 'label': 'String'},
        {'value': 'NoneType', 'label': 'NoneType'},
        {'value': 'list', 'label': 'List'},
        {'value': 'dict', 'label': 'Dictionary'},
        {'value': 'tuple', 'label': 'Tuple'},
        {'value': 'int64', 'label': 'Int64'},  # Example of a specific integer type
        # Add other native Python types here if you anticipate them and want specific labels
    ]

    # create datatypes in the database
    new_data_types = []
    for data_type in data_types:
        existing_data_type = DataType.query.filter_by(name=data_type["value"]).first()
        if existing_data_type:
            click.echo(f"Data type {data_type['value']} already exists")
            continue
        new_data_type = DataType(name=data_type["value"], description=data_type["label"])
        new_data_types.append(new_data_type)
    
    if len(new_data_types) > 0:
        db.session.add_all(new_data_types)
        db.session.commit()

  
    click.echo("Metadata for dataset created")




def get_description_by_name(fields, name):
    for field in fields:
        if field['name'] == name:
            return field['description']
    return None  # or a default message



@click.command(name='create-default-folders')
@with_appcontext
def create_default_folders():
    click.echo("Creating default folders...")
    # Create default folders for each user
    users = User.query.all()
    for user in users:
        # Create a folder for each user
        folder = FolderCategory(name="Default", created_by=user.id, uid =str(uuid.uuid4()), folder_type="dataset")
        # check if the folder already exists
        existing_folder = FolderCategory.query.filter_by(name="Default", created_by=user.id).first()
        if not existing_folder:
            db.session.add(folder)
            db.session.commit()
        else:
            folder = existing_folder

        # get all all the datasets that belong to the user that are not in any folder
        datasets = Dataset.query.filter_by(user_id=user.id).all()
        for dataset in datasets:
            # Create a folder item for each dataset
            folder_item = FolderItem(folder_category_id=folder.id, item_id=dataset.id, created_by=user.id)
            # check if the dataset is already in the folder
            existing_item = FolderItem.query.filter_by(item_id=dataset.id).first()
            if not existing_item:
                db.session.add(folder_item)
        db.session.commit()
    click.echo("Default folders created.")


@click.command(name='load-lookup-data')
@with_appcontext
def load_lookup_data():
    from app.models.core import AppLookup
    lookup_categories = [
        {"id": 1, "value": "Active", "category": "db_status", "active": True},
        {"id": 2, "value": "Inactive", "category": "db_status", "active": True},
        {"id": 3, "category": "db_type", "value": "PostgreSQL", "active": True},
        {"id": 4, "category": "db_type", "value": "MySQL", "active": True},
        {"id": 5, "category": "db_type", "value": "SQLite", "active": False},
        {"id": 6, "category": "db_type", "value": "SQL Server", "active": False},
        {"id": 7, "category": "db_type", "value": "Oracle", "active": False},
        {"id": 8, "category": "db_type", "value": "MongoDB", "active": False},
        {"id": 9, "category": "db_type", "value": "Redshift", "active": False},
        {"id": 10, "category": "db_type", "value": "Snowflake", "active": False},
        {"id": 11, "category": "db_type", "value": "BigQuery", "active": False},
        {"id": 12, "category": "db_type", "value": "MariaDB", "active": False},
        {"id": 13, "category": "db_type", "value": "Cassandra", "active": False},
        {"id": 14, "category": "db_type", "value": "Elasticsearch", "active": False},
        {"id": 15, "category": "db_type", "value": "Teradata", "active": False},
        {"id": 16, "category": "db_type", "value": "Vertica", "active": False},
        {"id": 17, "category": "db_type", "value": "Hadoop HDFS", "active": False},
        {"id": 18, "category": "db_type", "value": "Databricks", "active": False},
        {"id": 19, "category": "db_type", "value": "Azure SQL Database", "active": False},
        {"id": 20, "category": "db_type", "value": "Azure Synapse Analytics", "active": False},
        {"id": 21, "category": "db_type", "value": "Amazon Aurora", "active": False},
        {"id": 22, "category": "db_type", "value": "Cassandra", "active": False},
        {"id": 23, "category": "db_type", "value": "Elasticsearch", "active": False},
        {"id": 24, "category": "db_type", "value": "Teradata", "active": False},
        {"id": 25, "category": "db_type", "value": "Vertica", "active": False},
        {"id": 26, "category": "db_type", "value": "Hadoop HDFS", "active": False},
        {"id": 27, "category": "db_type", "value": "Databricks", "active": False},
        {"id": 28, "category": "db_type", "value": "Azure SQL Database", "active": False},
        {"id": 29, "category": "db_type", "value": "Azure Synapse Analytics", "active": False},
        {"id": 30, "category": "db_type", "value": "Amazon Aurora", "active": False},
        {"id": 31, "category": "db_type", "value": "Amazon DynamoDB", "active": False},
        {"id": 32, "category": "db_type", "value": "Amazon S3", "active": False},
        {"id": 33, "category": "data_source_type", "value": "File", "active": True},
        {"id": 34, "category": "data_source_type", "value": "Database", "active": True},
        {"id": 35, "category": "data_source_type", "value": "DHIS2", "active": True},
        {"id": 36, "category": "data_source_type", "value": "API", "active": True},
        {"id": 37, "category": "data_source_type", "value": "Cloud Storage", "active": True},
        {"id": 38, "category": "data_source_type", "value": "Devices", "active": True},


    ]

    # add the lookup categories to the database if they don't exist
    for lookup in lookup_categories:
        existing_lookup = AppLookup.query.filter_by(id=lookup['id']).first()
        if not existing_lookup:
            new_lookup = AppLookup(id=lookup["id"], category=lookup["category"], value=lookup["value"], active=lookup["active"])
            db.session.add(new_lookup)
        else:
            existing_lookup.category = lookup["category"]
            existing_lookup.value = lookup["value"]
            existing_lookup.active = lookup["active"]
       
    db.session.commit()
    click.echo("Lookup data loaded.")
       

@click.command(name='load-period-types')
@with_appcontext
def load_period_types():
    from app.modules.data_source.models import PeriodType
    period_types = [
        {"id": 1, "name": "Daily", "description": "Daily period", "active": True},
        {"id": 2, "name": "Weekly", "description": "Weekly period", "active": True},
        {"id": 3, "name": "Monthly", "description": "Monthly period", "active": True},
        {"id": 4, "name": "Quarterly", "description": "Quarterly period", "active": True},
        {"id": 5, "name": "Yearly", "description": "Yearly period", "active": True},
        {"id": 6, "name": "Semiannual", "description": "Semiannual period", "active": True},
        {"id": 7, "name": "Bimonthly", "description": "Bimonthly period", "active": True},
    ]

    for period_type in period_types:
        existing_period_type = PeriodType.query.filter_by(id=period_type['id']).first()
        if not existing_period_type:
            new_period_type = PeriodType(
                id=period_type["id"],
                name=period_type["name"],
                description=period_type["description"],
                is_active=period_type["active"]
            )
            db.session.add(new_period_type)
        else:
            existing_period_type.name = period_type["name"]
            existing_period_type.description = period_type["description"]
            existing_period_type.is_active = period_type["active"]

    db.session.commit()
    # Add logic to load period types into the database
    click.echo("Period types loaded.")



@click.command(name='load-organisation-unit-metadata')
@with_appcontext
def load_organisation_unit_metadata():
    from app.modules.data_source.models import OrganisationUnitLevel
    organisation_unit_levels = [
        {"id": 1, "name": "State"},
        {"id": 2, "name": "Local Government Area"},
        {"id": 3, "name": "Ward"},
        {"id": 4, "name": "Facility"},
    ]

    for level in organisation_unit_levels:
        existing_level = OrganisationUnitLevel.query.filter_by(id=level['id']).first()
        if not existing_level:
            new_level = OrganisationUnitLevel(
                id=level["id"],
                name=level["name"]
            )
            db.session.add(new_level)
        else:
            existing_level.name = level["name"]

    db.session.commit()

    from app.modules.data_source.models import OrganisationUnitAttribute
    organisation_unit_attributes = [
        {"id": 1, "name": "Ownership"},
        {"id": 2, "name": "Level of Care"},
    ]

    for attribute in organisation_unit_attributes:
        existing_attribute = OrganisationUnitAttribute.query.filter_by(id=attribute['id']).first()
        if not existing_attribute:
            new_attribute = OrganisationUnitAttribute(
                id=attribute["id"],
                name=attribute["name"]
            )
            db.session.add(new_attribute)
        else:
            existing_attribute.name = attribute["name"]

    db.session.commit()

    from app.modules.data_source.models import OrganisationUnit, OrganisationUnitAttribute, OrganisationUnitProperty
    # load organisation units into the database from a csv file
    import csv
    import os

    # csv_file_path = os.path.join(os.path.dirname(__file__),'uploads', 'bauchi_organisation_hierarchy.csv')
    csv_file_path = os.path.join(
        os.path.dirname(os.path.dirname(__file__)),
        "uploads",
        "bauchi_organisation_hierarchy.csv",
    )
    with open(csv_file_path, newline='') as csvfile:
        reader = csv.DictReader(csvfile)
        for row in reader:
            existing_unit = OrganisationUnit.query.filter_by(id=row['id']).first()
            if not existing_unit:
                new_unit = OrganisationUnit(
                    id=row["id"],
                    name=row["name"],
                    description=row["description"],
                    organisation_unit_code=row["organisation_unit_code"],
                    level_id=row["level"],
                    parent_id=row["parent_id"] if row["parent_id"] else None
                )
                db.session.add(new_unit)
                db.session.flush()

                # add the organisation unit attributes if any
                if "level_of_care" in row and row["level_of_care"]:
                    new_property = OrganisationUnitProperty(
                        organisation_unit_id=new_unit.id,
                        attribute_id=2,  # assuming "Level of Care" has id 2
                        value=row["level_of_care"]
                    )
                    db.session.add(new_property)

                if "ownership" in row and row["ownership"]:
                    new_property = OrganisationUnitProperty(
                        organisation_unit_id=new_unit.id,
                        attribute_id=1,  # assuming "Ownership" has id 1
                        value=row["ownership"]
                    )
                    db.session.add(new_property)

                db.session.flush()
            else:
                existing_unit.name = row["name"]
                existing_unit.description = row["description"]
                existing_unit.organisation_unit_code = row["organisation_unit_code"]
                existing_unit.level_id = row["level"]
                existing_unit.parent_id = row["parent_id"] if row["parent_id"] else None

                # update the organisation unit attributes if any
                if "level_of_care" in row and row["level_of_care"]:
                    existing_property = OrganisationUnitProperty.query.filter_by(
                        organisation_unit_id=existing_unit.id,
                        attribute_id=2
                    ).first()
                    if not existing_property:
                        new_property = OrganisationUnitProperty(
                            organisation_unit_id=existing_unit.id,
                            attribute_id=2,
                            value=row["level_of_care"]
                        )
                        db.session.add(new_property)
                    else:
                        existing_property.value = row["level_of_care"]

                if "ownership" in row and row["ownership"]:
                    existing_property = OrganisationUnitProperty.query.filter_by(
                        organisation_unit_id=existing_unit.id,
                        attribute_id=1
                    ).first()
                    if not existing_property:
                        new_property = OrganisationUnitProperty(
                            organisation_unit_id=existing_unit.id,
                            attribute_id=1,
                            value=row["ownership"]
                        )
                        db.session.add(new_property)
                    else:
                        existing_property.value = row["ownership"]
                
                db.session.flush()

    db.session.commit()


    click.echo("Organisation unit metadata loaded.")


@click.command(name="load-organisation-mappings")
@with_appcontext
def load_organisation_mappings():
    from app.modules.data_source.models import OrganisationMapping
    from config import Config

    mappings = [
        {
            "id": 1,
            "name": "NDARS Mapping",
            "created_at": "2026-09-24 12:19:43.357606",
            "updated_at": "2026-09-24 12:43:45.031310",
            "created_by": 1,
            "updated_by": 1,
            "column_definitions": [
                {"name": "master_hf_id", "data_type": "string"},
                {"name": "master_hf_name", "data_type": "string"},
                {"name": "master_lga", "data_type": "string"},
                {"name": "master_ward", "data_type": "string"},
                {"name": "master_level_of_care", "data_type": "string"},
                {"name": "master_ownership", "data_type": "string"},
                {"name": "dataset3_state", "data_type": "string"},
                {"name": "dataset3_lga", "data_type": "string"},
                {"name": "dataset3_hf_name", "data_type": "string"},
                {"name": "dataset3_id", "data_type": "string"},
            ],
            "file_name": "nhdars_hiv_matched_facility_list.parquet",
            "master_facility_columns": "master_hf_id",
        },
        {
            "id": 2,
            "name": "NHMIS Mapping",
            "created_at": "2026-10-14 17:53:35.085188",
            "updated_at": "2026-10-14 17:53:35.085188",
            "created_by": 1,
            "updated_by": None,
            "column_definitions": [
                {"name": "master_hf_id", "data_type": "string"},
                {"name": "master_hf_name", "data_type": "string"},
                {"name": "master_lga", "data_type": "string"},
                {"name": "master_ward", "data_type": "string"},
                {"name": "master_level_of_care", "data_type": "string"},
                {"name": "master_ownership", "data_type": "string"},
                {"name": "dataset4_orgunitlevel3", "data_type": "string"},
                {"name": "dataset4_orgunitlevel4", "data_type": "string"},
                {"name": "dataset4_hf_name", "data_type": "string"},
                {"name": "dataset4_organisationunitid", "data_type": "string"},
                {"name": "With data", "data_type": "string"},
            ],
            "file_name": "nhmis_dhis2_matched_facility_list.parquet",
            "master_facility_columns": "master_hf_id",
        },
    ]

    for values in mappings:
        
        parquet_path = Path(Config.PARQUET_PATH) / values["file_name"]
        if not parquet_path.is_file():
            raise click.ClickException(f"Parquet file not found: {parquet_path}")

        values = {
            **values,
            "created_at": datetime.fromisoformat(values["created_at"]),
            "updated_at": datetime.fromisoformat(values["updated_at"]),
        }

        mapping = db.session.get(OrganisationMapping, values["id"])
        if mapping is None:
            mapping = OrganisationMapping(id=values["id"])

            for field, value in values.items():
                if field != "id":
                    setattr(mapping, field, value)

            db.session.add(mapping)

    db.session.commit()
    click.echo("Organisation mappings loaded.")

    