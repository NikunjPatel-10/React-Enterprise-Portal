import "./DashboardWidgets.css"
import RecentActivities from "../RecentActivities/RecentActivities"
import Charts from "../../../../../shared/components/Charts/Charts"

interface RecentActivitiesProps {
    resourceTypes: any[];
}
const DashboardWidgets = ({ resourceTypes }: RecentActivitiesProps) => {
    return (
        <div className="dashboard-widgets">
            <Charts/>
            <RecentActivities resourceTypes={resourceTypes}/>
        </div>
    )
}

export default DashboardWidgets

