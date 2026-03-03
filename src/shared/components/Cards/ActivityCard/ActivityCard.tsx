import React from 'react';
import './ActivityCard.css';
import { Mail, Phone } from '../../../utilities/assets/shared.assets';

type Contact = {
  name: string;
  id: string;
  amount: string;
  gst: string;
  timestamp: string;
};

type ActivityCardProps = {
  author: string;
  action: string;
  status: string;
  title: string;
  description: string;
  changeNote: string;
  contacts: Contact[];
};

const ActivityCard: React.FC<ActivityCardProps> = ({
  author,
  action,
  status,
  title,
  description,
  changeNote,
  contacts,
}) => {
  return (
    <div className="activity-card">
      <div className="activity-header">
        <div className="author">
          <p>{author}</p>
          <span className="action"> {action}</span>
        </div>
        <div className="status-tag">{status}</div>
      </div>

      <div className="activity-title">{title}</div>
      <div className="activity-description">{description}</div>

      <div className="change-box">
        <span>{changeNote}</span>
        <a href="#">View details</a>
      </div>

      <div className="contact-list">
        {contacts.map((contact, index) => (
          <div className="contact-row" key={index}>
            <div className="contact-left">
              <a className="name" href="#">{contact.name}</a>
              <span className="id">{contact.id}</span>
              <span className="amount">{contact.amount}</span>
              <div className="gst">{contact.gst}</div>
            </div>
            <div className="contact-right">
              <div className="icons">
                <img src={Phone} alt="Phone"  />
                <img src={Mail} alt="Email" />
              </div>
              <div className="time">{contact.timestamp}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ActivityCard;
