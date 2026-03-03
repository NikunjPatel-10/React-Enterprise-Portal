import React from "react";
import CustomerFormContactDetailComponent from "./CustomerFormContactDetailComponent.tsx";
import BranchFormContactDetailComponent
    from "../../../Dashboard-Branch/Components/BranchHeader/BranchFormContactDetailComponent.tsx";

interface CommonHeaderProps {
    formDataValue: any;
    schema: any;
}

const CommonHeader: React.FC<CommonHeaderProps> = ({
                                                       formDataValue,
                                                       schema,
                                                   }: any) => {
    // console.log(formDataValue)
    // console.log(schema)
    return (
        <>
            {schema.formTitle === 'New Customer Form' && <CustomerFormContactDetailComponent formDataValue={formDataValue}/>}
            {schema.formTitle === 'New Vendor Form' && <CustomerFormContactDetailComponent formDataValue={formDataValue}/>}
            {schema.formTitle === 'New Employee Form' && <CustomerFormContactDetailComponent formDataValue={formDataValue}/>}
            {schema.formTitle === 'New Branch Form' && <BranchFormContactDetailComponent formDataValue={formDataValue}/>}
        </>
    );
};


export default CommonHeader;
