export type Activity = {
    activityId: string;
    enterpriseId: string;
    eventType: string;
    message: string;
    userInfo: {
      userId: string;
      userName: string;
      email: string;
    };
    resourceId: string;
    resourceType: string;
    resourceInfoForCard: {
      gst: string;
      pan: string;
      legalName: string;
      activeStatus?: string;
    };
    metaInfo: {
      ip: string;
      location: string;
    };
    moduleId: number;
    subModuleId: number;
    menuId: number;
    subMenuId: number;
    createdAt: string;
    updatedAt: string;
  };