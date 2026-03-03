import { statusOptions } from "../../../core/utilities/constants/core.constant";
import { WorkflowStatus } from "../../../core/utilities/enums/core.enum";

const statusData = [WorkflowStatus.APPROVED, WorkflowStatus.LOOKING_FOR_MORE, WorkflowStatus.REJECTED];

export const getFilteredStatusOptions = (data:any) => {
    if (data.status === WorkflowStatus.PENDING_FOR_APPROVAL) {
        return statusOptions.filter((option) =>
            statusData.includes(option.value)
        );
    } else if (
        data.status === WorkflowStatus.DRAFT ||
        data.status === WorkflowStatus.LOOKING_FOR_MORE
    ) {
        return statusOptions.filter((option: any) =>
            [WorkflowStatus.CANCELLED].includes(option.value)
        );
    }
    return statusOptions;
};