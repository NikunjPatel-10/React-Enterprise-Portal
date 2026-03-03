// Function to get ownershipCode by userId

import {jwtDecode} from "../../../utils/utils.ts";

const token = localStorage.getItem("jwt_access_token");

export function getOwnershipCode(resourceOwnershipResponseDtos: any): string | undefined {
    const decodedToken = jwtDecode(token);
    const user = resourceOwnershipResponseDtos.find(
        (item) => {
            console.log(item.userId, decodedToken?.sub);
            console.log(item.userId.toString() === decodedToken?.sub.toString());
            return item.userId.toString() === decodedToken?.sub.toString();
        }
    );
    return user?.ownershipCode.toString();
}


