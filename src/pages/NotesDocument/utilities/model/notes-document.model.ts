export interface Notes {
    noteId: string,
    resource: string,
    resourceId: string,
    notesDetail: string
  
}



export interface  getFilerNotes{
    searchParam: string,
    page: number,
    pageSize: number,
    userId: string,
    resourceType: string,
    resourceId: string,
    sortBy: string 
}

export interface notesData {
    noteId: string;
    userId: string;
    userName: string;
    resource: string;
    resourceId: string;
    noteDetail: string;
    timeStamp: string;
    createdAt: string;
    updatedAt: string;
}

export interface  getFilerDocuments{
    searchParam: string,
    page: number,
    pageSize: number,
    userId: string,
    resourceType: string,
    resourceId: string,
    sortBy: string 
}

export interface documentData {
   documentId: string,
      userId: string,
      userName: string,
      resource: string,
      resourceId: string,
      documentName: string,
      fileName: string,
      documentDescription: string,
      fileMastId: string,
      timeStamp: string,
      createdAt: string,
      updatedAt: string
}


export interface deleteResourceInfo{
     noteId?: string,
     documentId?:string
    resource: string,
    resourceId: string,
}