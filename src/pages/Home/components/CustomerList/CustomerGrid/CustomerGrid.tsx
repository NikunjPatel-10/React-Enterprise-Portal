"use client";

import React from 'react';
import './CustomerGrid.css';
import { fakeCustomers } from '../../../../../shared/utilities/assets/shared.assets';
import CustomerDetailCard from '../../../../../shared/components/Cards/CustomerDetailCard/CustomerDetailCard';

const CustomerGrid = () => {
  const rows = [];
  for (let i = 0; i < fakeCustomers.length; i += 3) {
    rows.push(fakeCustomers.slice(i, i + 3));
  }

  return (
    <div className="customer-grid">
      {rows.map((row, rowIndex) => (
        <div key={rowIndex} className="customer-row">
          {row.map((customer, index) => (
            <React.Fragment key={customer.id}>
              <div className="customer-card-wrapper">
                <CustomerDetailCard {...customer} />
              </div>

              {/* Only apply divider between cards, not after last card in the row */}
              {index < row.length - 1 && <div className="card-divider" />}
            </React.Fragment>
          ))}

          {/* Fill the last row with empty cards for layout spacing, no dividers */}
          {row.length < 3 &&
            Array(3 - row.length).fill(0).map((_, index) => (
              <div key={`empty-${rowIndex}-${index}`} className="customer-card-wrapper empty-card" />
            ))}

        </div>
      ))}
    </div>
  );
};

export default CustomerGrid;
