import React from "react";
import Button from "../../../../shared/components/Buttons/Button.tsx";
import './CommonHeaderForReview.css'

interface Props {
    onclickEdit: any;
    title: any;
    isFromReview:boolean
}

const CommonHeaderForReview: React.FC<Props> = ({
                                           onclickEdit,
                                                    title,
                                                    isFromReview
                                                       }) => {

    return (
        <div  className="common-header-review-wrapper">
            <div  className="common-header-review" >
                <div className="notes-header-left">
                    <div className="notes-header-info">
                        <div className="notes-header-name">Form Summary</div>
                        <div className="notes-header-gst">
                            {title}
                        </div>
                    </div>
                    {!isFromReview &&   <div className="button-wrapper" >
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={onclickEdit}
                        >
                            Edit Details
                        </Button>
                    </div>
                    }

                    {isFromReview &&   <div className="button-wrapper" >
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={onclickEdit}
                        >
                            Cancel
                        </Button>
                    </div>
                    }
                </div>

            </div>
        </div>

    );
};

export default CommonHeaderForReview;