import axiosInstance, { endpoints } from "../../../../utils/axios";

interface BookPayload {
bookId: string,
  isActive: boolean
}

export const getBookData = (bookPayload: BookPayload) => {
    return axiosInstance.post(endpoints.bookSetting.getBook,bookPayload);
  };