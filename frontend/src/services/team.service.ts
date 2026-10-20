import crudService from "../api/crud";
import { API_VERSION } from "../api/http.api";
import { Team } from "../types/core";

export const getOrgTeams = async (id: number) => {
    const orgTeamService = crudService<any>(`${API_VERSION}/teams`);
    const orgTeams = await orgTeamService.getAll();
    // create an array of teams
    if (orgTeams) {
        // return a list of teams
        return orgTeams.items.map((orgTeam: any) => orgTeam as Team);
    }
    else{
        return [];
    }
};
