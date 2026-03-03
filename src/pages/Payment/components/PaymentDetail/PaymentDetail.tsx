import React, { useState, useEffect } from 'react';
import { Minus, Plus } from '../../../../shared/utilities/assets/shared.assets';
import Tabs from '../../../../shared/components/Tab/Tabs';
import { EnterpriseBillingSummaryModel } from '../../utilities/EnterpriseBillingSummaryModel';
import Input from "../../../../shared/components/Inputs/Input/Input.tsx";

// Debounce hook
function useDebounce(value: any, delay: number) {
    const [debouncedValue, setDebouncedValue] = useState(value);

    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedValue(value);
        }, delay);

        return () => {
            clearTimeout(handler);
        };
    }, [value, delay]);

    return debouncedValue;
}

interface PaymentDetailProps {
    billingSummary?: EnterpriseBillingSummaryModel;
    setUsersCount?: any;
    setBranchesCount?: any;
}

const PaymentDetail: React.FC<PaymentDetailProps> = ({
                                                         billingSummary,
                                                         setUsersCount,
                                                         setBranchesCount
                                                     }) => {

    // main values
    const [users, setUsers] = useState(10);
    const [branches, setBranches] = useState(1);

    // typed values (for inputs only)
    const [typedUsers, setTypedUsers] = useState(10);
    const [typedBranches, setTypedBranches] = useState(1);

    // debounce only typed values
    const debouncedUsers = useDebounce(typedUsers, 1000);
    const debouncedBranches = useDebounce(typedBranches, 1000);

    const [priceSchema, setPriceSchema] = useState<any>(null);
    const [billingDetails, setBillingDetails] = useState<any>(null);

    // update when user types
    useEffect(() => {
        if (debouncedUsers !== users) {
            setUsers(debouncedUsers);
            setUsersCount(debouncedUsers);
        }
    }, [debouncedUsers]);

    useEffect(() => {
        if (debouncedBranches !== branches) {
            setBranches(debouncedBranches);
            setBranchesCount(debouncedBranches);
        }
    }, [debouncedBranches]);

    // update when billingSummary comes
    useEffect(() => {
        if (!billingSummary) return;

        const finalData = billingSummary.finalBillingDetails;

        setUsers(finalData.numberOfUsers);
        setBranches(finalData.numberOfBranches);

        setTypedUsers(finalData.numberOfUsers);
        setTypedBranches(finalData.numberOfBranches);

        setUsersCount(finalData.numberOfUsers);
        setBranchesCount(finalData.numberOfBranches);

        const updatedPriceSchema = {
            user: finalData.numberOfUsers,
            branch: finalData.numberOfBranches,
            pricesummary: [
                {
                    label: 'Number Of Modules',
                    value: billingSummary.billingDetailsForAlreadySavedModules.totalModules.toString(),
                    link: true,
                },
                {
                    label: 'Subscription Type',
                    value: billingSummary.billingDetailsForAlreadySavedModules.billingDetails.subscriptionType,
                },
                {
                    label: 'Sub-Total (incl. GST)',
                    value:
                        '₹' +
                        billingSummary.billingDetailsForAlreadySavedModules.billingDetails.totalSubCost.toLocaleString(
                            'en-IN'
                        ),
                },
                {
                    label: 'Additional branch charges',
                    value:
                        '₹' +
                        billingSummary.billingDetailsForAlreadySavedModules.billingDetails.totalAdditionalBranchCharge.toLocaleString(
                            'en-IN'
                        ),
                },
                {
                    label: 'Other Charges',
                    value:
                        '₹' +
                        billingSummary.billingDetailsForAlreadySavedModules.billingDetails.otherCharges.toLocaleString(
                            'en-IN'
                        ),
                },
                {
                    label: 'GST',
                    value: `${billingSummary.billingDetailsForAlreadySavedModules.billingDetails.gst}%`,
                },
                {
                    label: 'Total',
                    value:
                        '₹' +
                        billingSummary.billingDetailsForAlreadySavedModules.billingDetails.totalPrice.toLocaleString(
                            'en-IN'
                        ),
                    isTotal: true,
                },
            ],
        };

        setPriceSchema(updatedPriceSchema);

        const updatedFinal = {
            finalBillingDetails: [
                {
                    label: 'No. of Modules Added',
                    value: (
                        billingSummary.newlyAddedModuleList.length +
                        billingSummary.newlyRemovedModuleList.length
                    ).toString(),
                    link: true,
                },
                {
                    label: 'Subscription Type',
                    value: billingSummary.finalBillingDetails.subscriptionType,
                },
                {
                    label: 'Sub-Total (incl. GST)',
                    value: `₹${billingSummary.finalBillingDetails.totalSubCost.toLocaleString('en-IN')}`,
                },
                {
                    label: 'Additional branch charges',
                    value: `₹${billingSummary.finalBillingDetails.payableAdditionalBranchCharge.toLocaleString(
                        'en-IN'
                    )}`,
                },
                {
                    label: 'Other Charges',
                    value: `₹${billingSummary.finalBillingDetails.otherCharges.toLocaleString('en-IN')}`,
                },
                {
                    label: 'GST',
                    value: `${billingSummary.finalBillingDetails.gst}%`,
                },
                {
                    label: 'Total',
                    value:
                        '₹' +
                        (
                            billingSummary.finalBillingDetails.otherCharges +
                            billingSummary.finalBillingDetails.totalPayableAmount +
                            billingSummary.finalBillingDetails.payableAdditionalBranchCharge
                        ).toLocaleString('en-IN'),
                    isTotal: true,
                },
            ],
        };

        setBillingDetails(updatedFinal);
    }, [billingSummary]);

    if (!priceSchema) return null;

    return (
        <div className="pricing-summary">
            <div className="summary-header">
                <h3>Payment Details</h3>
                <a href="#" className="compare-price">
                    Compare Price
                </a>
            </div>

            <Tabs
                tabs={[
                    { label: 'Monthly' },
                    { label: 'Quarterly' },
                    { label: 'Yearly' },
                ]}
            />

            {/* Users */}
            <div className="count-box">
                <div className="count-row">
                    <span>Number Of Users</span>
                    <div className="counter">
                        <button
                            onClick={() => {
                                setUsers((u) => {
                                    const newVal = Math.max(1, u - 1);
                                    setTypedUsers(newVal);
                                    setUsersCount(newVal); // instant API
                                    return newVal;
                                });
                            }}
                        >
                            <img src={Minus} alt="-" />
                        </button>

                        <Input
                            type="number"
                            min={1}
                            value={typedUsers}
                            onChange={(e) => {
                                const n = Math.max(1, Number(e.target.value));
                                setTypedUsers(n);
                            }}
                        />

                        <button
                            onClick={() => {
                                setUsers((u) => {
                                    const newVal = u + 1;
                                    setTypedUsers(newVal);
                                    setUsersCount(newVal); // instant API
                                    return newVal;
                                });
                            }}
                        >
                            <img src={Plus} alt="+" />
                        </button>
                    </div>
                </div>

                {/* Branches */}
                <div className="count-row">
                    <span>Number Of Branches</span>
                    <div className="counter">
                        <button
                            onClick={() => {
                                setBranches((b) => {
                                    const newVal = Math.max(1, b - 1);
                                    setTypedBranches(newVal);
                                    setBranchesCount(newVal); // instant API
                                    return newVal;
                                });
                            }}
                        >
                            <img src={Minus} alt="-" />
                        </button>

                        <Input
                            type="number"
                            min={1}
                            value={typedBranches}
                            onChange={(e) => {
                                const n = Math.max(1, Number(e.target.value));
                                setTypedBranches(n);
                            }}
                        />

                        <button
                            onClick={() => {
                                setBranches((b) => {
                                    const newVal = b + 1;
                                    setTypedBranches(newVal);
                                    setBranchesCount(newVal); // instant API
                                    return newVal;
                                });
                            }}
                        >
                            <img src={Plus} alt="+" />
                        </button>
                    </div>
                </div>
            </div>

            <div className="summary-details">
                {priceSchema.pricesummary.map((item: any, index: number) => (
                    <div key={index} className={item.isTotal ? 'total' : ''}>
                        <span className="bill-label">{item.label}</span>
                        <p className="bill-value">{item.value}</p>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default PaymentDetail;
