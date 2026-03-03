export interface DesignationFormData  {
  id:any
    designationName: string | null;
    designationCode: string | null;
    parentDepartment: string | null;
    parentDesignation: string | null;
    reportingTo: string | null;
    hrSalaryCode: string | null;
    workingTime: { from: string; to: string };
    jobDescription: string | null;
  };

  export interface DesignationPayload  {
    id:any,
    name: string | null,
    code: string | null,
    parentDepartmentId: string | null,
    parentDesignationId:string | null,
    reportingId: string | null,
    salaryCode: string | null,
    rolesResponsibilities: string | null,
    workingFromTime: any,
    workingToTime:any
  };