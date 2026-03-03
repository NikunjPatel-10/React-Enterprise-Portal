// CreateOpeningBalance.tsx
import React, { useEffect, useState, useRef, useMemo } from 'react';
import styles from './CreateBalance.module.css';
import { BillsUpdatePopup } from '../components/BillsUpdatePopup/BillsUpdatePopup';
import SearchableSelectInput from '../../../shared/components/Inputs/SearchableSelectInput/SearchableSelectInput';
import Input from '../../../shared/components/Inputs/Input/Input';
import SelectInput from '../../../shared/components/Inputs/SelectInput/SelectInput';
import Button from '../../../shared/components/Buttons/Button';
import {
  getLedgerDDLApi,
  addOpeningBalanceApi,
  getLedgerById,
} from '../services/openingBalance.service';
import { ISaveOpeningBalancePayload } from '../models/openingBalance.model';
import OpeningBalanceList, {
  OpeningBalanceListRef,
} from '../components/OpeningBalanceList/OpeningBalanceList';
import { useBreadcrumb } from '../../../store/breadcrumbContext';
import { ROUTES } from '../../../core/utilities/constants/routes';
import { ROUTE_LABELS } from '../../../shared/components/BreadCrumb/BreadCrumb';
import { deepEqual } from '../../../shared/utilities/functions/deepEqual';
import { useUnsavedChanges } from '../../../shared/utilities/hooks/useUnsavedChanges';
import axiosInstance, { endpoints } from '../../../utils/axios';
import { focusField } from '../../../shared/utilities/functions/focusFields';
import { useSearchParams } from 'react-router-dom';
import { CREATE_BALANCE_STRINGS, CREATE_BALANCE_VALIDATIONS } from '../constants/strings';

const balanceTypeOptions = [
  { value: 'CR', label: 'Credit' },
  { value: 'DR', label: 'Debit' },
];

interface FormData {
  ledgerAccountId: string;
  amount: string;
  balanceType: 'CR' | 'DR' | '';
}

interface FormErrors {
  ledgerAccountId?: string;
  amount?: string;
  balanceType?: string;
}

const initialFormData: FormData = {
  ledgerAccountId: '',
  amount: '',
  balanceType: '',
};

const CreateOpeningBalance: React.FC = () => {
  const [isBillUpdatePopupOpen, setIsBillUpdatePopupOpen] = useState(false);
  const [totalBillsCount, setTotalBillsCount] = useState(0);
  const [ledgers, setLedgers] = useState<any[]>([]);
  const [selectedLedgerDetail, setSelectedLedgerDetail] = useState<any | null>(null);
  const [refreshOpeningBalance, setRefreshOpeningBalance] = useState(false);
  // Unified form state
  const [formData, setFormData] = useState<FormData>(initialFormData);
  const initialFormDataLoaded = useRef<FormData>(initialFormData);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitDone, setIsSubmitDone] = useState(false);
  const [financialYearId, setFinancialYearId] = useState<any>(0);
  const openingBalanceListRef = useRef<OpeningBalanceListRef>(null);
  const { setBreadcrumbs } = useBreadcrumb();
  const [searchParams, setSearchParams] = useSearchParams();

  
  useEffect(()=>{
    const accountName = searchParams.get("accountName")
    const selectedAccount = ledgers.find((item)=> item.accountName === accountName)
    setFormData({
      ...formData,
      ledgerAccountId:selectedAccount?.value
    })

  },[searchParams,ledgers])

  useEffect(() => {
    const breadcrumbs = [
      { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
      {
        label: ROUTE_LABELS[ROUTES.OPENING_BALANCE_SETUP],
        link: ROUTES.OPENING_BALANCE_SETUP,
        active: true,
      },
    ];
    setBreadcrumbs(breadcrumbs);
  }, [setBreadcrumbs]);

  useEffect(() => {
    const fetchLedgers = async () => {
      try {
        const ledgerResponse = await getLedgerDDLApi();
        const ledgerData = ledgerResponse?.data?.rdata || [];
        setLedgers(
          Array.isArray(ledgerData)
            ? ledgerData.map((item: any) => {


              return {
                value: item.ledgerAccountId,
                label: `${item.accountName}  <div style="color:#999; font-size:12px;">(${item.ledgerHeadName})</div>`
                ,
                accountCode: item.accountCode,
                ledgerHeadName: item.ledgerHeadName,
                accountName: item.accountName,
              }

            }
            )
            : []
        );
      } catch (err) {
        console.error('Error fetching ledgers:', err);
      }
    };
    fetchLedgers();
  }, [refreshOpeningBalance]);

  useEffect(() => {
    const fetchLedgerDetail = async () => {
      if (!formData.ledgerAccountId) {
        setSelectedLedgerDetail(null);
        setTotalBillsCount(0);
        return;
      }

      try {
        const response = await getLedgerById({ ledgerAccountId: formData.ledgerAccountId });
        const ledgerDetail = response?.data?.rdata || {};
        setSelectedLedgerDetail(ledgerDetail);
        setTotalBillsCount(ledgerDetail.openingBillsCount || 0);
      } catch (err) {
        console.error('Error fetching ledger details:', err);
      }
    };
    fetchLedgerDetail();
  }, [formData.ledgerAccountId, refreshOpeningBalance]);

  useEffect(() => {
    getFinancialYearData()
  }, [])


  const getFinancialYearData = async () => {
    try {
      const response = await axiosInstance.get(`${endpoints.getFinancialYear}?isClosed=false&&isCurrent=true&&fyCode=&&sortDir=DESC&&searchParam=`);

      const res = response?.data;

      if (res.rcode === 200 && res.rdata) {
        const data = res.rdata;
        setFinancialYearId((data[0].fyId));
      }
    } catch (err) {
    }
  }


  // Check if form has changed
  const hasFormChanged = useMemo(() => {
    if (!initialFormDataLoaded.current) return false;
    const initial = initialFormDataLoaded.current;
    const current = formData;

    if (deepEqual(initial, current)) return false; //deepEqual function to check if objects are equal
    return true;
  }, [formData]);

  // Check if form has unsaved changes and show popup
  const { UnsavedChangesPopup } = useUnsavedChanges({
    hasUnsavedChanges: hasFormChanged, isFormSubmitted: isSubmitDone, isDraftForm: false
  });


  const handleInputChange = (
    field: keyof FormData,
    value: string | 'CR' | 'DR' | ''
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value === '' || /^\d*\.?\d*$/.test(value)) {
      handleInputChange('amount', value);
    }
  };

  const validateForm = (): FormErrors => {
    const newErrors: FormErrors = {};
    if (!formData.ledgerAccountId) {
      newErrors.ledgerAccountId = CREATE_BALANCE_VALIDATIONS.LEDGER_ACCOUNT_REQUIRED;
    }
    if (!formData.amount) {
      newErrors.amount = CREATE_BALANCE_VALIDATIONS.BALANCE_TYPE_REQUIRED;
    } else if (isNaN(Number(formData.amount)) || Number(formData.amount) <= 0) {
      newErrors.amount = CREATE_BALANCE_VALIDATIONS.OPENING_BALANCE_INVALID;
    }
    if (!formData.balanceType) {
      newErrors.balanceType = CREATE_BALANCE_VALIDATIONS.BALANCE_TYPE_REQUIRED;
    }
    setErrors(newErrors)
    return newErrors;
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      const firstErrorField = Object.keys(validationErrors)[0];
      focusField(firstErrorField);
      return;
    }


    const payload: ISaveOpeningBalancePayload = {
      ledgerAccountId: formData.ledgerAccountId,
      amount: Number(formData.amount),
      balanceType: formData.balanceType as 'CR' | 'DR',
      financialYearId: financialYearId
    };

    try {
      const response = await addOpeningBalanceApi(payload);
      if (response.data.rcode === 200) {
        setIsSubmitDone(true);
        setFormData({
          ledgerAccountId: '',
          amount: '',
          balanceType: '',
        });
        setTotalBillsCount(0);
        setSelectedLedgerDetail(null);
        setErrors({});
        openingBalanceListRef.current?.refreshList();
      }
    } catch (error: any) {
      console.error('Error saving opening balance:', error);
    }
  };

  const handleRefreshOpeningBalanceList = () => {
    setRefreshOpeningBalance(true);
    openingBalanceListRef.current?.refreshList();
  };

  const handleOpeningBalanceEdit = (data: any) => {
    setFormData({
      ledgerAccountId: data.ledgerAccountId,
      amount: data.debitBalance > 0 ? data.debitBalance.toString() : data.creditBalance > 0 ? data.creditBalance.toString() : '',
      balanceType: data.debitBalance > 0 ? 'DR' : data.creditBalance > 0 ? 'CR' : '',
    });

    setTotalBillsCount(data.openingBillsCount || 0);
    setErrors({});
  };

  return (
    <div className={styles.appContainer}>
      <div className={styles.pageContainer}>
        <div className={styles.openingBalanceFormWrapper}>
          <form className={styles.openingBalanceForm} onSubmit={handleSave} noValidate>
            <div className={styles.formField}>
              <SearchableSelectInput
                label={CREATE_BALANCE_STRINGS.LEDGER_ACCOUNT}
                placeholder={CREATE_BALANCE_STRINGS.LEDGER_ACCOUNT_PLACEHOLDER_TEXT}
                options={ledgers}
                value={formData.ledgerAccountId}
                onChange={(val) => handleInputChange('ledgerAccountId', val)}
                errorMessage={errors.ledgerAccountId}
                name="ledgerAccountId"
              />
            </div>

            <div className={styles.formField}>
              <Input
                label={CREATE_BALANCE_STRINGS.OPENING_BALANCE}
                name="amount"
                placeholder={CREATE_BALANCE_STRINGS.OPENING_BALANCE_PLACEHOLDER_TEXT}
                value={formData.amount}
                onChange={handleAmountChange}
                errorMessage={errors.amount}
                type="text"
              />
            </div>

            <div className={styles.formField}>
              <SelectInput
                label={CREATE_BALANCE_STRINGS.BALANCE_TYPE}
                placeholder={CREATE_BALANCE_STRINGS.BALANCE_TYPE_PLACEHOLDER_TEXT}
                options={balanceTypeOptions}
                value={formData.balanceType}
                onChange={(val) => handleInputChange('balanceType', val as 'CR' | 'DR')}
                errorMessage={errors.balanceType}
                name="balanceType"
              />
            </div>

            <div className={styles.formButtons}>
              <div className={styles.formButtonsWrapper}>

                <div className={styles.addOpeningBillsWrapper}>
                  <Button
                    variant="secondary"
                    type="button"
                    onClick={() => setIsBillUpdatePopupOpen(true)}
                    disabled={!formData.ledgerAccountId}
                  >
                    {CREATE_BALANCE_STRINGS.ADD_OPENING_BALANCE}
                  </Button>

                  <span
                    className={styles.totalBillsCount}
                    title={`Total Bills Count: ${totalBillsCount}`}
                  >
                    {totalBillsCount}
                  </span>
                </div>

                <Button type="submit">Save</Button>
              </div>
            </div>
          </form>
        </div>

        <OpeningBalanceList
          ref={openingBalanceListRef}
          onOpeningBalanceEdit={handleOpeningBalanceEdit}
        />
      </div>

      <BillsUpdatePopup
        isOpen={isBillUpdatePopupOpen}
        onClose={() => setIsBillUpdatePopupOpen(false)}
        ledgerAccountId={formData.ledgerAccountId}
        ledgerDetails={selectedLedgerDetail}
        refreshOpeningBalance={handleRefreshOpeningBalanceList}
      />
      {UnsavedChangesPopup}
    </div>
  );
};

export default CreateOpeningBalance;