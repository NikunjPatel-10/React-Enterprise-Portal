"use client";

import React from 'react';
import SystemUserDetailCard from "./SystemUserDetailCard.tsx";
import {SystemUserData} from "../../models/system-user.model.ts";
import EmptyTable from '../../../../shared/components/EmptyTable/EmptyTable.tsx';


interface SystemUserDataProps {
    data: SystemUserData[];
    onRefreshApi?: () => void;
}

const BranchDataGrid = ({data, onRefreshApi}: SystemUserDataProps) => {
    const rows = [];
    for (let i = 0; i < data.length; i += 3) {
        rows.push(data.slice(i, i + 3));
    }
    return (
        <div id='grid-wrapper' className="customer-grid">
            {

                rows && rows.length > 0 ?
                    rows.map((row, rowIndex) => (
                        <div key={rowIndex} className="customer-row">
                            {row.map((branch, index) => (
                                <React.Fragment key={branch.id}>
                                    <div className="customer-card-wrapper">
                                        <SystemUserDetailCard data={branch} onRefreshApi={onRefreshApi}/>
                                    </div>
                                    {index < row.length - 1 && <div className="card-divider"/>}
                                </React.Fragment>
                            ))}
                            {row.length < 3 &&
                                Array(3 - row.length).fill(0).map((_, index) => (
                                    <div key={`empty-${rowIndex}-${index}`}
                                         className="customer-card-wrapper empty-card"/>
                                ))}

                        </div>
                    ))
                    :
                    <div>
                        <EmptyTable/>
                    </div>
            }
        </div>
    );
};

export default BranchDataGrid;
