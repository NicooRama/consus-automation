import {RoleModel} from "./role.model";
import {Role} from "./role.interface";

export const RoleService = {
    find: async (userId: string): Promise<Role> => {
        const role = await RoleModel.findOne({userId}).lean().exec();
        return role || {
            userId,
            role: 'client'
        }
    }
}
