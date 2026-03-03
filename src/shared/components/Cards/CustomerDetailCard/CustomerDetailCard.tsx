import React, {useEffect, useState} from "react";
import "./CustomerDetailCard.css";
import {
    CheckedBox,
    Delete,
    Eye,
    LocationPin,
    Mail,
    MenuTable,
    Pencil,
    Phone,
    PROFILE,
    RefreshCircle,
    StarFilled,
    StarOutline,
} from "../../../utilities/assets/shared.assets";
import CheckboxButton from "../../CheckBox/CheckBox";
import PopoverMenu from "../../Popover/Popover";
import Tooltip from "../../Tooltip/Tooltip";
import SelectPopover from "../../Popover/SelectPopover";
import { PopupFormModal } from "../../Popups/Popups";

interface CustomerDetailCardProps {
    important: boolean;
    id: string;
    type: string;
    name: string;
    nickName: string;
    gstNo: string;
    location: string;
    email: string;
    contact: string;
    balance: number;
    status: string;
    dateTime: string;
    avatar?: string;
}

const changeStatusOptions = [
    {value: "Active", label: "Active", icon: CheckedBox},
    {value: "Reject", label: "Reject", icon: Delete},
];

const CustomerDetailCard: React.FC<CustomerDetailCardProps> = ({
                                                                   important,
                                                                   id,
                                                                   name,
                                                                   gstNo,
                                                                   location,
                                                                   contact,

                                                                   email,
                                                                   balance,
                                                                   dateTime,
                                                               }) => {
    const balanceFormatted = `₹ ${Math.abs(balance).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
    })} ${balance < 0 ? "Dr." : "Cr."}`;

    const [date] = dateTime.split(" ");
    const [isChecked, setIsChecked] = useState<boolean>(false);
    const [isHovered, setIsHovered] = useState<boolean>(false);
    const [popoverOpen, setPopoverOpen] = useState<boolean>(false);
    const [modalType, setModalType] = useState<'accept' | 'reject' | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
// Update open handler to take a type
    const handleModalOpen = (type: 'accept' | 'reject') => {
        setModalType(type);
        setIsModalOpen(true);
    };

    const handleModalCancel = () => {
        setIsModalOpen(false);
       
    };

    const handleModalFormSubmit = (reason: string) => {
        console.log(`${modalType?.toUpperCase()} Reason:`, reason);
        setIsModalOpen(false);
        // setModalType(null);
    };


    // Close popover if it's open and card loses hover
    useEffect(() => {
        if (!isHovered && popoverOpen) {
            setPopoverOpen(false);
        }
    }, [isHovered, popoverOpen]);

const handleStatusSelect = (value: string)=> {
    if(value === "Active"){
        handleModalOpen("accept");
    }
    if(value === "Reject"){
        handleModalOpen("reject");
    }
}

    return (
        <div
            className={`customer-card ${isHovered ? "hovered" : ""}`}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => {
                setTimeout(() => {
                    if (!popoverOpen) {
                        setIsHovered(false);
                    }
                }, 100);
            }}


        >
            <div className="top-row">
                <CheckboxButton
                    value="1"
                    name="cardcheckbox"
                    checked={isChecked}
                    onChange={(value, checked) => setIsChecked(checked)}
                />
                <span className="id">#{id}</span>

                <div className="action-buttons">

                    {important && (
                        <img src={StarFilled} alt="important" className="important-icon" width={24} height={24}/>
                    )}

                    {!important && (
                        <img src={StarOutline} alt="not important" className="important-icon" width={24} height={24}/>
                    )}

                    {/* <PopoverMenu
                        position="left"
                        onOpenChange={(open) => {
                            setPopoverOpen(open);
                            if (!open) {
                                setIsHovered(false);
                            } else {
                                setIsHovered(true);
                            }
                        }}
                        trigger={
                            <button className="menu-button">
                                <img
                                    src={RefreshCircle}
                                    alt="More"
                                    className="table-menu-icon"
                                />
                            </button>
                        }
                        // onOpenChange={(open) => setPopoverOpen(open)}
                    >
                        <div onClick={() => handleModalOpen('accept')}>
                            <img src={CheckedBox} alt="Edit" className="table-menu-icon"/>{" "}
                            Accept
                        </div>
                        <div onClick={() => handleModalOpen('reject')}>
                            <img src={Delete} alt="View" className="table-menu-icon"/> Reject
                        </div>
                    </PopoverMenu> */}
<SelectPopover
 border={true}
          trigger={
              <button className="menu-button">
                                <img
                                    src={RefreshCircle}
                                    alt="More"
                                    className="table-menu-icon"
                                />
                            </button>
          }
          position="left"
          options={changeStatusOptions}
          onSelect={(value) => handleStatusSelect(value)}
           


/>

                    {/* <button
            style={{
              width: "32px",
              height: "32px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <img src={MenuTable} alt="menu" className="icon" />
          </button> */}
                    <PopoverMenu
                        position="left"
                        trigger={
                            <button className="menu-button">
                                <img src={MenuTable} alt="More" className="table-menu-icon"/>
                            </button>
                        }
                        onOpenChange={(open) => {
                            setPopoverOpen(open);
                            if (!open) {
                                setIsHovered(false);
                            } else {
                                setIsHovered(true);
                            }
                        }}
                    >
                        <div>
                            <img src={Pencil} alt="Edit" className="table-menu-icon"/> Edit
                        </div>
                        <div>
                            <img src={Eye} alt="View" className="table-menu-icon"/> View
                        </div>
                        <div>
                            <img src={Pencil} alt="Delete" className="table-menu-icon"/> Add
                            Notes
                        </div>
                        <div>
                            <img src={Pencil} alt="Delete" className="table-menu-icon"/> Add
                            Document
                        </div>
                    </PopoverMenu>
                </div>
            </div>

            <div className="name-section">
                <div style={{display: "flex", alignItems: "center", gap: "16px"}}>
                    <img src={PROFILE} className="avatar"/>
                    <div className="info">
                        <div className="userId">#C101</div>
                        <div style={{display: "flex", alignItems: "center"}}>
                            <div className="title">{name}</div>
                        </div>
                    </div>
                </div>
                <div className="status">Waiting for Approval</div>
            </div>

            <div className="location-line">
                <div className="location">
                    <img src={LocationPin} alt="location"/>
                    {location}
                    <span></span>
                    <p>ABC Tech</p>
                </div>

                <div className="contacts">
                    <button>
                        <Tooltip content={contact} position="bottom-left">
                            <img src={Phone} alt="phone"/>
                        </Tooltip>

                    </button>
                    <button>
                        <Tooltip content={email} position="bottom-left">

                            <img src={Mail} alt="mail"/>
                        </Tooltip>
                    </button>
                </div>
            </div>
            {/* {location} &nbsp; &bull; &nbsp; {nickName}</div> */}

            <div className="bottom-row">
                <div className="bottom-left">
                    <div className="gst">{gstNo}</div>
                    <div className="date">{date}</div>
                </div>

                <div className="bottom-right">
                    <p>Balance</p>
                    <span>{balanceFormatted}</span>
                </div>
            </div>
            <PopupFormModal
                title={modalType === 'accept' ? 'Approve Customer' : modalType === 'reject' ? 'Reject Customer' : ''}
                isActive={isModalOpen}
                onCancel={handleModalCancel}
                onSubmit={handleModalFormSubmit}
                submitText={modalType === 'accept' ? 'Approve' : modalType === 'reject' ? 'Reject' : ''}
                cancelText="Cancel"
                submitColor={modalType === 'accept' ? '#3AA76D' : modalType === 'reject' ? '#FF0000' : ''}
                cancelColor="#7E22CE"
                maxLength={200}
            />
        </div>
    );
};

export default CustomerDetailCard;
