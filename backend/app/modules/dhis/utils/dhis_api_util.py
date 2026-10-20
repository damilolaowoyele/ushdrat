import requests
import pandas as pd
import json

from requests.auth import HTTPBasicAuth

class DHISApiUtil:
    
    # initialize the class with the DHIS2 server URL, username and password
    def __init__(self, url, username, password):
        self.url = url
        self.username = username
        self.password = password

    # get the datasets from the DHIS2 server
    def get_datasets(self):
        response = requests.get(
            self.url + '/api/29/dataSets.json?paging=false&fields=id,name,code,periodType', auth=HTTPBasicAuth(self.username, self.password))
        return response.json()['dataSets']


    # get the data elements from the DHIS2 server
    def get_data_elements(self):
        response = requests.get(
            self.url + '/api/dataElements.json?paging=false&fields=id,name,code', auth=HTTPBasicAuth(self.username, self.password))
        return response.json()['dataElements']

    # get category option combos from the DHIS2 server
    def get_category_option_combos(self):
        response = requests.get(
            self.url + '/api/29/categoryOptionCombos.json?paging=false&fields=id,name', auth=HTTPBasicAuth(self.username, self.password))
        return response.json()['categoryOptionCombos']


    # get categories from the DHIS2 server
    def get_categories(self):
        response = requests.get(
            self.url + '/api/29/categories.json?paging=false&fields=id,name,code', auth=HTTPBasicAuth(self.username, self.password))
        return response.json()['categories']


    # get organisation units from the DHIS2 server
    def get_organisation_units(self):
        response = requests.get(
            self.url + '/api/29/organisationUnits.json?paging=false&fields=id,name,code, path', auth=HTTPBasicAuth(self.username, self.password))
        return response.json()['organisationUnits']


    # get organisation unit levels from the DHIS2 server
    def get_organisation_unit_levels(self):
        response = requests.get(
            self.url + '/api/29/organisationUnitLevels.json?paging=false&fields=id,name,level', auth=HTTPBasicAuth(self.username, self.password))
        return response.json()['organisationUnitLevels']


    # get a data set by id from the DHIS2 server
    def get_dataset_by_id(self, id):
        response = requests.get(
            self.url + '/api/29/dataSets/' + id + '.json?fields=:all', auth=HTTPBasicAuth(self.username, self.password))
        return response.json()

    # get a data element by id from the DHIS2 server
    def get_data_element_by_id(self, id):
        response = requests.get(
            self.url + '/api/29/dataElements/' + id + '.json?fields=:all', auth=HTTPBasicAuth(self.username, self.password))
        return response.json()

    # get data values from the DHIS2 server
    def get_data_values(self, data_set_id, period, org_unit_id):
        response = requests.get(
            self.url + '/api/29/dataValueSets.json?dataSet=' + data_set_id + '&period=' + period + '&orgUnit=' + org_unit_id + '&paging=false&children=true', auth=HTTPBasicAuth(self.username, self.password))
        return response.json()['dataValues']
    

    # get data values from the DHIS2 server with start and end date with pagination
    def get_data_values_with_date_range(self, data_set_id, start_date, end_date):
        all_data_values = []
        page = 1
        page_size = 1000

        while True:
            response = requests.get(
                self.url + f'/api/29/dataValueSets.json?dataSet={data_set_id}&startDate={start_date}&endDate={end_date}&paging=true&page={page}&pageSize={page_size}', 
                auth=HTTPBasicAuth(self.username, self.password)
            )
            data = response.json()
            data_values = data.get('dataValues', [])
            all_data_values.extend(data_values)

            if len(data_values) < page_size:
                break
            page += 1

        return all_data_values

    def get_data_values_paginated(self, data_set_id, start_date, end_date, org_unit_id, page, page_size):
        # response = requests.get(
        #     self.url + f'/api/29/dataValueSets.json?dataSet={data_set_id}&period={period}&orgUnit={org_unit_id}&paging=true&page={page}&pageSize={page_size}', 
        #     auth=HTTPBasicAuth(self.username, self.password)
        # )
        print(f'/api/29/dataValueSets.json?dataSet={data_set_id}&startDate={start_date}&orgUnit={org_unit_id}&endDate={end_date}&paging=true&page={page}&pageSize={page_size}&children=true')
        response = requests.get(
                self.url + f'/api/29/dataValueSets.json?dataSet={data_set_id}&startDate={start_date}&orgUnit={org_unit_id}&endDate={end_date}&paging=true&page={page}&limit={page_size}&children=true', 
                auth=HTTPBasicAuth(self.username, self.password)
            )
        
        print('Response Status Code:', response.status_code)
        return response.json()['dataValues']
    

    def get_period(self, id):
        response = requests.get(
            self.url + '/api/29/periods/' + id + '.json?fields=:all', auth=HTTPBasicAuth(self.username, self.password))
        return response.json()
