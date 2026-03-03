export interface roleRoleSetupPayload{
    userId: null | any,
    fullName: string,
    firstName:string,
    lastName:string
    username: string,
    password: string,
    email:string,
    contactNumber: string,
    enterpriseId: any,
    keycloakOrganizationId: any,
    loginUserId: any,
    isUserDetailRequired: any,
    sysUserDetailDto: {
      branchList: any,
      departmentId: string,
      designationId: string,
      reportingTo: string,
      accessLevel: string,
      loginStartTime: string,
      loginEndTime: string,
      ipAddress: string | any,
      userStatus: string
    }
}