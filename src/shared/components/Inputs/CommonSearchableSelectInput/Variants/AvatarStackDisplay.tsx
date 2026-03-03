import { getInitials, getNameColor } from "../../../../../core/utilities/constants/core.constant.ts";
import {SearchIcon} from "../../../../utilities/assets/shared.assets.ts";

const AvatarStackDisplay = ({ selectedOptions = [], placeholder }: any) => {

    const options = Array.isArray(selectedOptions) ? selectedOptions : [];

    return (
        <div className="variant-avatar-list variant-container">
            {options.length > 0 &&
            <div className="avatar-stack">
                {/* Use optional chaining ?.slice just in case */}
                {options?.slice(0, 3).map((user: any) => {
                    const avatarUrl = user.avatar || user.profileImage;

                    return (
                        <div
                            key={user.id}
                            className="stacked-avatar"
                            style={{
                                backgroundColor: avatarUrl ? 'transparent' : getNameColor(user.name),
                                zIndex: 10
                            }}
                        >
                            {avatarUrl ? (
                                <img
                                    src={avatarUrl}
                                    alt={user.name}
                                    className="stacked-avatar-img"
                                    onError={(e) => {
                                        // Fallback if image link is broken
                                        (e.target as HTMLImageElement).style.display = 'none';
                                    }}
                                />
                            ) : (
                                getInitials(user.name)
                            )}
                        </div>
                    );
                })}

                {/* Counter for remaining items */}
                {options.length > 3 && (
                    <div className="stacked-avatar more-count" style={{ backgroundColor: '#9ca3af' }}>
                        +{options.length - 3}
                    </div>
                )}
            </div>
            }

            <span className="stack-label">
                {options.length ? `${options.length} Selected` : placeholder}
            </span>
            { options.length < 1 && <img src={SearchIcon} alt="search"/>}
        </div>
    );
};

export default AvatarStackDisplay;