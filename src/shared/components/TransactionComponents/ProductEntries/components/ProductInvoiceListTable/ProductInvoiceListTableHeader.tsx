import './ProductInvoiceListTableHeader.css'


import StatusSelectPopover from '../../../../StatusSelectPopover/StatusSelectPopover'

import TableViewToggle from '../../../../TableViewToggle/TableViewToggle'
import SearchBar from '../../../../Inputs/SearchBar/SearchBar'
import { ArrowDown, Filter } from '../../../../../utilities/assets/shared.assets'


const ProductInvoiceListTableHeader = () => {
  return (

        <div  className="productInvoice-table-header" style={{width:"100%"}} >
        <div className="table-header-left">
          <SearchBar
            placeholder="Search here"
            searchValue=''
            onChange={()=> {}}
          />
           <span className="divider"></span>
          <button className="icon-button" title="Filter" >
            <img src={Filter} />
          </button>
         
        </div>
        <div className="table-header-right">
          {/* {status !== WorkflowStatus.APPROVED && (
            <div className="branch-select-dropdown">
              <SearchableFilterSelectInput
                  options={[]}
                  value=''
                onChange={()=> {}}
                placeholder={STRINGS.BRANCH}
                style={{width: '330px'}}
              />
              <Tooltip
                content={[STRINGS.VISIBLE_WHEN_THE_RECORD, STRINGS.USED_TO_SEARCH]}
              >
                <img src={InfoCircle} alt="Info" style={{ width: "20px", height: "20px" }} />
              </Tooltip>
            </div>
          )} */}
          <span className="divider"></span>
          <StatusSelectPopover
            border={true}
            trigger={
              <div className="dropdown" title="Status Filter">
                <span style={{maxWidth: '90px', minWidth: '90px'}}>
                  Status
                </span>
                <span className="dropdown-arrow">
                  <img src={ArrowDown} alt="Dropdown" />
                </span>
              </div>
            }
            position="left"
            options={[]}
            onSelect={()=> {}}
            selectedValue={status}
          />
          <span className="divider"></span>
          {/* <CheckboxButton
            label="Show marked as important only"
            value="1"
            name="isImportant"
            checked={false}
            onChange={()=> { }}
          /> */}
          {/* <span className="divider"></span> */}
          <TableViewToggle paramKey="tableview" />
         
        </div>
    </div>
  )
}

export default ProductInvoiceListTableHeader