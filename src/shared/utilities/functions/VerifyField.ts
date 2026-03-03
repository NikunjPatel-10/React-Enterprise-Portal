// Common verification function
import { GstVerificationResponse } from "../../../core/utilities/model/inlineProcessGst.ts";
import axiosInstance, {endpoints} from "../../../utils/axios.ts";

export async function getBusinessDetailFromGst(gstNumber: string): Promise<GstVerificationResponse> {
    try {
        const response = await axiosInstance.post<GstVerificationResponse>(endpoints.inlineProcess.gstVerify, {
            "gst": gstNumber
        },{
            metadata: {
                isInterceptorErrorPopupRequired : true
            }
        });
        return response.data;
    } catch (error) {
        console.log(error);
        throw error;
    }
}

export async function getBankDetailFromIfscCode(ifsc: string): Promise<GstVerificationResponse> {
    try {
        const response = await axiosInstance.post<GstVerificationResponse>(endpoints.inlineProcess.bankByIfsc, {
            "ifsc": ifsc
        },{
            metadata: {
                isInterceptorErrorPopupRequired : true
            }
        });
        return response.data;
    } catch (error) {
        console.log(error);
        throw error;
    }
}

