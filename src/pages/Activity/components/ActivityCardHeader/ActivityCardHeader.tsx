import './ActivityCardHeader.css'

const ActivityCardHeader = ({activity}:any) => {
  return (
    <div className="activities-header">
    <div>
        <span className="activities-user">{activity.userInfo.userName}</span>
        <span className="activities-action">{activity.message}</span>
    </div>
    <span className="activities-tag">{(activity.resourceType).toLowerCase()
              .replace(/_/g, ' ')
              .replace(/^\w/, c => c.toUpperCase())}</span>
</div>
  )
}

export default ActivityCardHeader