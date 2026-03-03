
import { useSearchParams } from 'react-router-dom'
import './CustomerList.css'
import CustomerListHeader from './CustomerListHeader/CustomerListHeader'
import CustomerGrid from './CustomerGrid/CustomerGrid'
import { dashboardData } from '../../../../shared/utilities/assets/shared.assets'
import CustomerTable from '../../../../shared/components/Table/components/CustomerTable/CustomerTable'

const CustomerList = () => {
  const [searchParams] = useSearchParams()
  const viewType = searchParams.get('tableview') || 'list' // Default to list view

  return (
    <div className='customer-list-wrapper'>
      <CustomerListHeader/>
      
      {viewType === 'grid' ? (
        <CustomerGrid />
      ) : (
        <CustomerTable data={dashboardData}/>
      )}
    </div>
  )
}

export default CustomerList