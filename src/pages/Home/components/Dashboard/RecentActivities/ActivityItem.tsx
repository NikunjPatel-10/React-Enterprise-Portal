
import { AddSquareDefault, Mail, Phone } from "../../../../../shared/utilities/assets/shared.assets";
import "./RecentActivity.css"

interface Activity {
  user: string;
  action: string;
  tag: string;
  description: string;
  footer: {
    user: string;
    id: string;
  };
  time: {
    gst: string;
    date: string;
  };
}

const ActivityItem: React.FC<{ activity: Activity }> = ({ activity }) => {
  return (

    <div className="activity-item-container">
      <span>
            <img src={AddSquareDefault} alt="Add"/>
          </span>
          <div className="activity-item">
      <div className="activity-content">
        <div className="activity-header">
          <div>
          <span className="activity-user">{activity.user}</span>
          <span className="activity-action">{activity.action}</span>
          </div>
          
          <span className="activity-tag">{activity.tag}</span>
        </div>
        <div className="activity-description">{activity.description}</div>
       
        <div className="activity-footer">
          <div>
          <span className="activity-footer-user">{activity.footer.user}</span>
          <span className="activity-id">{activity.footer.id}</span>
          </div>
         <div className="activity-icons">
          <a href="#">
            <img src={Phone} alt="phone" />
          </a>
          <a href="#">
            <img src={Mail} alt="mail" />
          </a>
          </div>
        </div>

        <div className="activity-meta">
          <span className="activity-gst">{activity.time.gst}</span>
         
        
          <span className="activity-date">{activity.time.date}</span>
        </div>
      </div>
    </div>
    </div>
    
  );
};

export default ActivityItem;
