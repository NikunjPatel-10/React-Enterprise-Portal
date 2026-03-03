"use client";

import React from 'react';
import EmptyTable from '../../../../shared/components/EmptyTable/EmptyTable.tsx';
import CustomerDetailCard from '../ProductDetailCard/ProductDetailCard.tsx';
import { IProduct } from '../../models/productList.model.ts';
interface CustomerDataProps {
    data: IProduct[];
    onRefreshApi?: () => void;
}
const ProductGrid = ({data, onRefreshApi}: CustomerDataProps) => {
    console.log("data before row map",data);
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
                    {row.map((product, index) => 
                    
                    (

                        <React.Fragment >
                            <div className="customer-card-wrapper">
                                <CustomerDetailCard data ={product} onRefreshApi={onRefreshApi}  />
                            </div>
                            {index < row.length - 1 && <div className="card-divider"/>}
                        </React.Fragment>
                    )
                    
                    )}
                    {row.length < 3 &&
                        Array(3 - row.length).fill(0).map((_, index) => (
                            <div key={`empty-${rowIndex}-${index}`} className="customer-card-wrapper empty-card"/>
                        ))}

                </div>
            ))
            : 
             <div className="noData" >
            <EmptyTable/>
            </div>
            }
        </div>
    );
};

export default ProductGrid;
