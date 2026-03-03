export interface ownershipPayload {
        resourceType: string,
        resourceId: string,
        userOwnershipList: any[]
}

export interface fetchOwnershipPayload {
    resourceType: string,
    resourceId: string,
}