import crudService from "../api/crud";
import { API_VERSION } from "../api/http.api";
import { User } from "../types/core";

export const getOrgUser = async (id: number) => {
    const orgUserService = crudService<any>(`${API_VERSION}/organisation_users`);
    const orgUsers = await orgUserService.getAll();
    // create an array of users
    if (orgUsers) {
        // return a list of users
        return orgUsers.items.map((orgUser: any) => orgUser.user as User);
    }
    else{
        return [];
    }
};
