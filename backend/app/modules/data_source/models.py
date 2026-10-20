from unicodedata import name

from app.extensions import db
from sqlalchemy import Column, Integer, Text, Date, Boolean, ForeignKey, DateTime, func, Index
from sqlalchemy.orm import relationship

class PeriodType(db.Model):
    __tablename__ = 'period_type'
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(255), nullable=False)
    description = db.Column(db.Text, nullable=True)
    created_at = db.Column(db.DateTime, nullable=False, server_default=db.func.now())
    updated_at = db.Column(db.DateTime, nullable=False, server_default=db.func.now(), onupdate=db.func.now())
    is_active = db.Column(db.Boolean, nullable=False, server_default='1')

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'description': self.description,
            'created_at': self.created_at,
            'updated_at': self.updated_at,
            'is_active': self.is_active,
        }

class DataElement(db.Model):
    __tablename__ = 'data_element'
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(255), nullable=False)
    description = db.Column(db.Text, nullable=True)
    created_at = db.Column(db.DateTime, nullable=False, server_default=db.func.now())
    updated_at = db.Column(db.DateTime, nullable=False, server_default=db.func.now(), onupdate=db.func.now())
    created_by = db.Column(db.Integer, nullable=True)
    updated_by = db.Column(db.Integer, nullable=True)
    is_active = db.Column(db.Boolean, nullable=False, server_default='1')
    period_type_id = db.Column(db.Integer, db.ForeignKey('period_type.id'), nullable=False)
    data_source_id = db.Column(db.String(100), nullable=True)
    last_synced_at = db.Column(db.DateTime, nullable=True)

    period_type = relationship('PeriodType', backref='data_elements')

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'description': self.description,
            'created_at': self.created_at,
            'updated_at': self.updated_at,
            'created_by': self.created_by,
            'updated_by': self.updated_by,
            'is_active': self.is_active,
            'period_type_id': self.period_type_id,
            'data_source_id': self.data_source_id,
            'last_synced_at': self.last_synced_at,
            'period_type': self.period_type.to_dict() if self.period_type else None,
        }


class OrganisationUnitLevel(db.Model):
    __tablename__ = 'organisation_unit_level'
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(255), nullable=False)


class OrganisationUnit(db.Model):
    __tablename__ = 'organisation_unit'
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(255), nullable=False)
    organisation_unit_code = db.Column(db.String(255), nullable=True)
    description = db.Column(db.Text, nullable=True)
    created_at = db.Column(db.DateTime, nullable=False, server_default=db.func.now())
    updated_at = db.Column(db.DateTime, nullable=False, server_default=db.func.now(), onupdate=db.func.now())
    created_by = db.Column(db.Integer, nullable=True)
    updated_by = db.Column(db.Integer, nullable=True)
    is_active = db.Column(db.Boolean, nullable=False, server_default='1')
    parent_id = db.Column(db.Integer, db.ForeignKey('organisation_unit.id'), nullable=True)

    level_id = db.Column(db.Integer, db.ForeignKey('organisation_unit_level.id'), nullable=True)

    parent = relationship(
        "OrganisationUnit",
        remote_side=[id],
        back_populates="children",
    )

    children = relationship(
        "OrganisationUnit",
        back_populates="parent",
        cascade="all, delete-orphan",
    )
    level = relationship('OrganisationUnitLevel', backref='organisation_units')
    props = relationship(
        "OrganisationUnitProperty",
        back_populates="organisation_unit",
        cascade="all, delete-orphan",
    )

  

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'organisation_unit_code': self.organisation_unit_code,
            'description': self.description,
            'created_at': self.created_at,
            'updated_at': self.updated_at,
            'created_by': self.created_by,
            'updated_by': self.updated_by,
            'is_active': self.is_active,
            'parent_id': self.parent_id,
            'level_id': self.level_id,
            'props': [prop.to_dict() for prop in self.props],
            'children': [child.to_dict() for child in self.children]
        }


class OrganisationUnitAttribute(db.Model):
    __tablename__ = 'organisation_unit_attribute'
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.Text, nullable=True)

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name
        }


class OrganisationUnitProperty(db.Model):
    __tablename__ = 'organisation_unit_property'
    id = db.Column(db.Integer, primary_key=True)
    organisation_unit_id = db.Column(db.Integer, db.ForeignKey('organisation_unit.id'), nullable=False)
    attribute_id = db.Column(db.Integer, db.ForeignKey('organisation_unit_attribute.id'), nullable=False)
    value = db.Column(db.Text, nullable=True)

    organisation_unit = relationship('OrganisationUnit', back_populates='props')
    attribute = relationship('OrganisationUnitAttribute', backref='properties')

    def to_dict(self):
        return {
            'id': self.id,
            'organisation_unit_id': self.organisation_unit_id,
            'attribute_id': self.attribute_id,
            'value': self.value,
            'attribute': self.attribute.to_dict() if self.attribute else None
        }




class DataValue(db.Model):
    __tablename__ = 'data_value'
    id = db.Column(db.Integer, primary_key=True)
    data_element_id = db.Column(db.Integer, db.ForeignKey('data_element.id'), nullable=False)
    value = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.DateTime, nullable=False, server_default=db.func.now())
    updated_at = db.Column(db.DateTime, nullable=False, server_default=db.func.now(), onupdate=db.func.now())
    created_by = db.Column(db.Integer, nullable=True)
    updated_by = db.Column(db.Integer, nullable=True)
    is_active = db.Column(db.Boolean, nullable=False, server_default='1')
    organisation_unit_id = db.Column(db.Integer, db.ForeignKey('organisation_unit.id'), nullable=False)
    report_date = db.Column(db.Date, nullable=False)

    data_element = relationship('DataElement', backref='data_values')
    organisation_unit = relationship('OrganisationUnit', backref='data_values')

    def to_dict(self):
        return {
            'id': self.id,
            'data_element_id': self.data_element_id,
            'value': self.value,
            'created_at': self.created_at,
            'updated_at': self.updated_at,
            'created_by': self.created_by,
            'updated_by': self.updated_by,
            'is_active': self.is_active,
            'organisation_unit_id': self.organisation_unit_id,
            'report_date': self.report_date,
            'data_element': self.data_element.to_dict() if self.data_element else None,
            'organisation_unit': self.organisation_unit.to_dict() if self.organisation_unit else None,
        }


class OrganisationMapping(db.Model):
    __tablename__ = 'organisation_mapping'
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.DateTime, nullable=False, server_default=db.func.now())
    updated_at = db.Column(db.DateTime, nullable=False, server_default=db.func.now(), onupdate=db.func.now())
    created_by = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=True)
    updated_by = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=True)
    column_definitions = db.Column(db.JSON, nullable=True)
    file_name = db.Column(db.Text, nullable=True)
    master_facility_columns = db.Column(db.Text, nullable=True)

    created_user = relationship('User', foreign_keys=[created_by])
    updated_user = relationship('User', foreign_keys=[updated_by])


    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'created_at': self.created_at,
            'updated_at': self.updated_at,
            'created_by': self.created_by,
            'updated_by': self.updated_by,
            'column_definitions': self.column_definitions,
            'file_name': self.file_name,
            'master_facility_columns': self.master_facility_columns,
            'created_user': self.created_user.to_dict() if self.created_user else None,
            'updated_user': self.updated_user.to_dict() if self.updated_user else None
        }
    



class Indicator(db.Model):
    __tablename__ = 'indicator'
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.Text, nullable=False)
    code = db.Column(db.Text, nullable=False)
    description = db.Column(db.Text, nullable=True)
    type = db.Column(db.Text, nullable=True)
    factor = db.Column(db.Float, nullable=True)
    created_at = db.Column(db.DateTime, nullable=False, server_default=db.func.now())
    updated_at = db.Column(db.DateTime, nullable=False, server_default=db.func.now(), onupdate=db.func.now())
    created_by = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=True)
    updated_by = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=True)
    numerator = db.Column(db.JSON, nullable=True)
    denominator = db.Column(db.JSON, nullable=True)
    thresholds = db.Column(db.JSON, nullable=True)
    status = db.Column(db.Text, nullable=True)

    created_user = relationship('User', foreign_keys=[created_by])
    updated_user = relationship('User', foreign_keys=[updated_by])

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'code': self.code,
            'description': self.description,
            'type': self.type,
            'factor': self.factor,
            'created_at': self.created_at,
            'updated_at': self.updated_at,
            'created_by': self.created_by,
            'updated_by': self.updated_by,
            'numerator': self.numerator,
            'denominator': self.denominator,
            'thresholds': self.thresholds,
            'status': self.status,
            'created_user': self.created_user.to_dict() if self.created_user else None,
            'updated_user': self.updated_user.to_dict() if self.updated_user else None,
        }