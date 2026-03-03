import axiosInstance, {endpoints} from "../../../../utils/axios.ts";

interface BookSettingData {
    bookId: string;
    isActive: any;
}

export const getBookDetailsApiService = (BookSettingData: BookSettingData) => {
    return axiosInstance.post(endpoints.bookSetting.getBook,BookSettingData);
};