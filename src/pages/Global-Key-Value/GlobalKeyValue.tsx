
"use client";

import { useEffect, useState } from "react";
import styles from "./GlobalKeyValue.module.css";
import GlobalKeyTable from "./component/GlobalKeyTable/GlobalKeyTable";
import { useNavigate } from "react-router-dom";
import Button from "../../shared/components/Buttons/Button";
import { getAllKeyValue } from "./utilities/services/global-key.service";


const GlobalKeyValue = () => {
  const navigate = useNavigate();
  const [dummyData, setDummyData] = useState([])
  const [isApiFailureOpen, setIsApiFailureOpen] = useState(false);
const [responseData,setResponseData] = useState(null);


   useEffect(() => {
      const getAllKeyValueData = async () => {
        try {
       let moduleId = 1;
       let keyName = 'country'
          const response = await getAllKeyValue(moduleId,keyName);
          const res = response.data;
          if (res.rcode === 200) {
            setDummyData(res.rdata)
          }
          if (res.rcode !== 200) {
            setResponseData(res)
            setIsApiFailureOpen(true);
          }
        } catch (error) {
          console.error('Error fetching departments:', error);
        }
      };
      getAllKeyValueData();
    }, [])

  const handleRowClick = (rowData: Record<string, string | number | boolean>) => {
    navigate(`/global-key-update/${rowData.id}`);
  };

  return (
    <div className={styles.container}>
      <div className={styles.headerSection}>
        <div className={styles.titleDescription}>
          <h1 className={styles.pageTitle}>Global Key Value</h1>
          <div className={styles.pageDescription}>
            <p>
              Manage global keys and their values across the application. You can
              create, edit, and delete keys as needed.
            </p>
          </div>
        </div>
        <Button type="button" onClick={() => navigate("/global-key-create/")}>
          Create New
        </Button>
      </div>
      <GlobalKeyTable data={dummyData} onRowClick={handleRowClick} />
      
    </div>
  );
};

export default GlobalKeyValue;