import axiosInstance, { endpoints } from "../../../../utils/axios";
import { deleteResourceInfo, getFilerDocuments, getFilerNotes, Notes } from "../model/notes-document.model";

export const saveNotes = (notesPayload:Notes) => {
  return axiosInstance.post(endpoints.notes.saveAndUpdate, notesPayload)
}

export const getAllNotes = (getFilterNotesPayload:getFilerNotes) => {
  return axiosInstance.post(endpoints.notes.getFilterNotes,getFilterNotesPayload);
};
export const deleteNote = (resourceInfo:deleteResourceInfo) => {
  return axiosInstance.post(endpoints.notes.delete, {
    resourceId:resourceInfo.resourceId,
    resourceType:resourceInfo.resource,
    noteId:resourceInfo.noteId
  });
};


export const getAllDocuments = (getFilterDcoumentPayload:getFilerDocuments) => {
  return axiosInstance.post(endpoints.document.getFilterDocuments,getFilterDcoumentPayload);
};

export const deleteDocument = (resourceInfo:deleteResourceInfo) => {
  return axiosInstance.post(endpoints.document.delete, {
     resourceId:resourceInfo.resourceId,
    resourceType:resourceInfo.resource,
    documentId:resourceInfo.documentId
  });
};
