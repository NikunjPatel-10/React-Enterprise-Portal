import React from 'react';
import CustomerDraftCreatedCard from '../ActivityCardGroup/CustomerDraftCreatedCard/CustomerDraftCreatedCard';
import CustomerDraftChangedCard from '../ActivityCardGroup/CustomerDraftChangedCard/CustomerDraftChangedCard';
import CustomerActiveStatusChangedCard from '../ActivityCardGroup/CustomerActiveStatusChangedCard/CustomerActiveStatusChangedCard';
import CustomerDraftStatusChangedCard from '../ActivityCardGroup/CustomerDraftStatusChangedCard/CustomerDraftStatusChangedCard';
import CustomerDraftImportanceChangedCard from '../ActivityCardGroup/CustomerDraftImportanceChangedCard/CustomerDraftImportanceChangedCard';
import CustomerDraftOwnerShipChangedCard from '../ActivityCardGroup/CustomerDraftOwnerShipChangedCard/CustomerDraftOwnerShipChangedCard';
import CustomerDraftDocumentAddedCard from '../ActivityCardGroup/CustomerDraftDocumentAddedCard/CustomerDraftDocumentAddedCard';
import CustomerDraftNotesAddedCard from '../ActivityCardGroup/CustomerDraftNotesAddedCard/CustomerDraftNotesAddedCard';
import CustomerDraftNotesChangedCard from '../ActivityCardGroup/CustomerDraftNotesChangedCard/CustomerDraftNotesChangedCard';
import CustomerDraftNotesDeletedCard from '../ActivityCardGroup/CustomerDraftNotesDeletedCard/CustomerDraftNotesDeletedCard';
import CustomerDraftDocumentChangedCard from '../ActivityCardGroup/CustomerDraftDocumentChangedCard/CustomerDraftDocumentChangedCard';
import CustomerDraftDocumentDeletedCard from '../ActivityCardGroup/CustomerDraftDocumentDeletedCard/CustomerDraftDocumentDeletedCard';
import CustomerDraftTagsAddedCard from '../ActivityCardGroup/CustomerDraftTagsAddedCard/CustomerDraftTagsAddedCard';
import CustomerDraftTagsRemovedCard from '../ActivityCardGroup/CustomerDraftTagsRemovedCard/CustomerDraftTagsRemovedCard';
import VendorDraftImportanceChangedCard from '../ActivityCardGroup/VendorDraftImportanceChangedCard/VendorDraftImportanceChangedCard';
import VendorImportanceChangedCard from '../ActivityCardGroup/VendorImportanceChangedCard/VendorImportanceChangedCard';
import VendorDraftCreatedCard from '../ActivityCardGroup/VendorDraftCreatedCard/VendorDraftCreatedCard';
import VendorDraftChangedCard from '../ActivityCardGroup/VendorDraftChangedCard/VendorDraftChangedCard';
import VendorDraftOwnerShipChangedCard from '../ActivityCardGroup/VendorDraftOwnerShipChangedCard/VendorDraftOwnerShipChangedCard';
import VendorOwnerShipChangedCard from '../ActivityCardGroup/VendorOwnerShipChangedCard/VendorOwnerShipChangedCard';
import VendorApprovedCard from '../ActivityCardGroup/VendorApprovedCard/VendorApprovedCard';
import VendorDraftStatusChangedCard from '../ActivityCardGroup/VendorDraftStatusChangedCard/VendorDraftStatusChangedCard';
import VendorDraftApprovedCard from '../ActivityCardGroup/VendorDraftApprovedCard/VendorDraftApprovedCard';
import VendorCreatedCard from '../ActivityCardGroup/VendorCreatedCard/VendorCreatedCard';
import VendorChangedCard from '../ActivityCardGroup/VendorChangedCard/VendorChangedCard';
import VendorDraftNotesAddedCard from '../ActivityCardGroup/VendorDraftNotesAddedCard/VendorDraftNotesAddedCard';
import VendorDraftNotesChangedCard from '../ActivityCardGroup/VendorDraftNotesChangedCard/VendorDraftNotesChangedCard';
import VendorDraftNotesDeletedCard from '../ActivityCardGroup/VendorDraftNotesDeletedCard/VendorDraftNotesDeletedCard';
import VendorDraftDocumentAddedCard from '../ActivityCardGroup/VendorDraftDocumentAddedCard/VendorDraftDocumentAddedCard';
import VendorDraftDocumentChangedCard from '../ActivityCardGroup/VendorDraftDocumentChangedCard/VendorDraftDocumentChangedCard';
import VendorDraftDocumentDeletedCard from '../ActivityCardGroup/VendorDraftDocumentDeletedCard/VendorDraftDocumentDeletedCard';
import VendorDraftTagsAddedCard from '../ActivityCardGroup/VendorDraftTagsAddedCard/VendorDraftTagsAddedCard';
import VendorDraftTagsRemovedCard from '../ActivityCardGroup/VendorDraftTagsRemovedCard/VendorDraftTagsRemovedCard ';
import CustomerOwnerShipChangedCard from '../ActivityCardGroup/CustomerOwnerShipChangedCard/CustomerOwnerShipChangedCard';
import CustomerDraftApprovedCard from '../ActivityCardGroup/CustomerDraftApprovedCard/CustomerDraftApprovedCard';
import CustomerCreatedCard from '../ActivityCardGroup/CustomerCreatedCard/CustomerCreatedCard';
import CustomerChangedCard from '../ActivityCardGroup/CustomerChangedCard/CustomerChangedCard';
import CustomerImportanceChangedCard from '../ActivityCardGroup/CustomerImportanceChangedCard/CustomerImportanceChangedCard';
import EnterprisedCreatedCard from '../ActivityCardGroup/EnterprisedCreatedCard/EnterprisedCreatedCard';
import SystemUserCreatedCard from '../ActivityCardGroup/SystemUserCreatedCard/SystemUserCreatedCard';
import VendorActiveStatusChangedCard from '../ActivityCardGroup/VendorActiveStatusChangedCard/VendorActiveStatusChangedCard';
import ActivityCommonCard from '../ActivityCardGroup/ActivityCommonCard/ActivityCommonCard';
import BranchActiveStatusChangedCard from '../ActivityCardGroup/BranchActiveStatusChangedCard/BranchActiveStatusChangedCard';
import BranchChangedCard from '../ActivityCardGroup/BranchChangedCard/BranchChangedCard';
import BranchCreatedCard from '../ActivityCardGroup/BranchCreatedCard/BranchCreatedCard';
import BranchImportanceChangedCard from '../ActivityCardGroup/BranchImportanceChangedCard/BranchImportanceChangedCard';
import BranchOwnerShipChangedCard from '../ActivityCardGroup/BranchOwnerShipChangedCard/BranchOwnerShipChangedCard';
import BranchDraftChangedCard from '../ActivityCardGroup/BranchDraftChangedCard/BranchDraftChangedCard';
import BranchDraftApprovedCard from '../ActivityCardGroup/BranchDraftApprovedCard/BranchDraftApprovedCard';
import BranchDraftCreatedCard from '../ActivityCardGroup/BranchDraftCreatedCard/BranchDraftCreatedCard';
import BranchDraftImportanceChangedCard from '../ActivityCardGroup/BranchDraftImportanceChangedCard/BranchDraftImportanceChangedCard';
import BranchDraftStatusChangedCard from '../ActivityCardGroup/BranchDraftStatusChangedCard/BranchDraftStatusChangedCard';
import BranchDraftOwnerShipChangedCard from '../ActivityCardGroup/BranchDraftOwnerShipChangedCard/BranchDraftOwnerShipChangedCard';
import BranchDraftNotesChangedCard from '../ActivityCardGroup/BranchDraftNotesChangedCard/BranchDraftNotesChangedCard';
import BranchDraftNotesDeletedCard from '../ActivityCardGroup/BranchDraftNotesDeletedCard/BranchDraftNotesDeletedCard';
import BranchDraftDocumentAddedCard from '../ActivityCardGroup/BranchDraftDocumentAddedCard/BranchDraftDocumentAddedCard';
import BranchDraftDocumentChangedCard from '../ActivityCardGroup/BranchDraftDocumentChangedCard/BranchDraftDocumentChangedCard';
import BranchDraftDocumentDeletedCard from '../ActivityCardGroup/BranchDraftDocumentDeletedCard/BranchDraftDocumentDeletedCard';
import BranchDraftTagsAddedCard from '../ActivityCardGroup/BranchDraftTagsAddedCard/BranchDraftTagsAddedCard';
import BranchDraftTagsRemovedCard from '../ActivityCardGroup/BranchDraftTagsRemovedCard/BranchDraftTagsRemovedCard';
import SignInCard from '../ActivityCardGroup/SignInCard/SignInCard';
import FirstTimeResetPasswordCard from '../ActivityCardGroup/FirstTimeResetPasswordCard/FirstTimeResetPasswordCard';
import ForgetPasswordCard from '../ActivityCardGroup/ForgetPasswordCard/ForgetPasswordCard';
import TrialActivatedCard from '../ActivityCardGroup/TrialActivatedCard/TrialActivatedCard';
import BranchNotesCreatedCard from '../ActivityCardGroup/BranchNotesCreatedCard/BranchNotesCreatedCard';
import BranchDraftNotesAddedCard from '../ActivityCardGroup/BranchDraftNotesAddedCard/BranchDraftNotesAddedCard';
import BranchNotesChangedCard from '../ActivityCardGroup/BranchNotesChangedCard/BranchNotesChangedCard';
import BranchNotesDeletedCard from '../ActivityCardGroup/BranchNotesDeletedCard/BranchNotesDeletedCard';
import BranchDocumentCreatedCard from '../ActivityCardGroup/BranchDocumentCreatedCard/BranchDocumentCreatedCard';
import BranchDocumentChangedCard from '../ActivityCardGroup/BranchDocumentChangedCard/BranchDocumentChangedCard';
import BranchDocumentDeletedCard from '../ActivityCardGroup/BranchDocumentDeletedCard/BranchDocumentDeletedCard';
import BranchTagsChangedCard from '../ActivityCardGroup/BranchTagsChangedCard/BranchTagsChangedCard';
import CustomerNotesCreatedCard from '../ActivityCardGroup/CustomerNotesCreatedCard/CustomerNotesCreatedCard';
import CustomerNotesChangedCard from '../ActivityCardGroup/CustomerNotesChangedCard/CustomerNotesChangedCard';
import CustomerNotesDeletedCard from '../ActivityCardGroup/CustomerNotesDeletedCard/CustomerNotesDeletedCard';
import CustomerDocumentChangedCard from '../ActivityCardGroup/CustomerDocumentChangedCard/CustomerDocumentChangedCard';
import CustomerDocumentDeletedCard from '../ActivityCardGroup/CustomerDocumentDeletedCard/CustomerDocumentDeletedCard';
import CustomerTagsAddedCard from '../ActivityCardGroup/CustomerTagsAddedCard/CustomerTagsAddedCard';
import VendorNotesCreatedCard from '../ActivityCardGroup/VendorNotesCreatedCard/VendorNotesCreatedCard';
import VendorNotesChangedCard from '../ActivityCardGroup/VendorNotesChangedCard/VendorNotesChangedCard';
import VendorNotesDeletedCard from '../ActivityCardGroup/VendorNotesDeletedCard/VendorNotesDeletedCard';
import VendorDocumentsCreatedCard from '../ActivityCardGroup/VendorDocumentsCreatedCard/VendorDocumentsCreatedCard';
import VendorDocumentsChangedCard from '../ActivityCardGroup/VendorDocumentsChangedCard/VendorDocumentsChangedCard';
import VendorDocumentsDeletedCard from '../ActivityCardGroup/VendorDocumentsDeletedCard/VendorDocumentsDeletedCard';
import VendorTagsChangedCard from '../ActivityCardGroup/VendorTagsChangedCard/VendorTagsChangedCard';
import EmployeeActiveStatusChangedCard from '../ActivityCardGroup/EmployeeActiveStatusChangedCard/EmployeeActiveStatusChangedCard';
import EmployeeNotesCreatedCard from '../ActivityCardGroup/EmployeeNotesCreatedCard/EmployeeNotesCreatedCard';
import EmployeeNotesChangedCard from '../ActivityCardGroup/EmployeeNotesChangedCard/EmployeeNotesChangedCard';
import EmployeeNotesDeletedCard from '../ActivityCardGroup/EmployeeNotesDeletedCard/EmployeeNotesDeletedCard';
import EmployeeDocumentCreatedCard from '../ActivityCardGroup/EmployeeDocumentCreatedCard/EmployeeDocumentCreatedCard';
import EmployeeDocumentChangedCard from '../ActivityCardGroup/EmployeeDocumentChangedCard/EmployeeDocumentChangedCard';
import EmployeeDocumentDeletedCard from '../ActivityCardGroup/EmployeeDocumentDeletedCard/EmployeeDocumentDeletedCard';
import EmployeeTagsAddedCard from '../ActivityCardGroup/EmployeeTagsAddedCard/EmployeeTagsAddedCard';
import EmployeeOwnerShipChangedCard from '../ActivityCardGroup/EmployeeOwnerShipChangedCard/EmployeeOwnerShipChangedCard';
import EmployeeCreatedCard from '../ActivityCardGroup/EmployeeCreatedCard/EmployeeCreatedCard';
import EmployeeChangedCard from '../ActivityCardGroup/EmployeeChangedCard/EmployeeChangedCard';
import EmployeeImportanceChangedCard from '../ActivityCardGroup/EmployeeImportanceChangedCard/EmployeeImportanceChangedCard';
import EmployeeDraftCreatedCard from '../ActivityCardGroup/EmployeeDraftCreatedCard/EmployeeDraftCreatedCard';
import EmployeeDraftChangedCard from '../ActivityCardGroup/EmployeeDraftChangedCard/EmployeeDraftChangedCard';
import EmployeeDraftStatusChangedCard from '../ActivityCardGroup/EmployeeDraftStatusChangedCard/EmployeeDraftStatusChangedCard';
import EmployeeDraftImportanceChangedCard from '../ActivityCardGroup/EmployeeDraftImportanceChangedCard/EmployeeDraftImportanceChangedCard';
import EmployeeDraftOwnerShipChangedCard from '../ActivityCardGroup/EmployeeDraftOwnerShipChangedCard/EmployeeDraftOwnerShipChangedCard';
import EmployeeDraftApprovedCard from '../ActivityCardGroup/EmployeeDraftApprovedCard/EmployeeDraftApprovedCard';
import DepartmentCreatedCard from '../ActivityCardGroup/DepartmentCreatedCard/DepartmentCreatedCard';
import DepartmentChangedCard from '../ActivityCardGroup/DepartmentChangedCard/DepartmentChangedCard';
import DesignationCreatedCard from '../ActivityCardGroup/DesignationCreatedCard/DesignationCreatedCard';
import DesignationChangedCard from '../ActivityCardGroup/DesignationChangedCard/DesignationChangedCard';
import CustomerDocumentCreatedCard from '../ActivityCardGroup/CustomerDocumentCreatedCard/CustomerDocumentCreatedCard';
import CustomerTagsChangedCard from '../ActivityCardGroup/CustomerTagsChangedCard/CustomerTagsChangedCard';
import SystemUserChangedCard from '../ActivityCardGroup/SystemUserChangedCard/SystemUserChangedCard';
import SystemUserImportanceChangedCard from '../ActivityCardGroup/SystemUserImportanceChangedCard/SystemUserImportanceChangedCard';
import SystemUserActiveStatusChangedCard from '../ActivityCardGroup/SystemUserActiveStatusChangedCard/SystemUserActiveStatusChangedCard';
import EmployeeTagsChangedCard from '../ActivityCardGroup/EmployeeTagsChangedCard/EmployeeTagsChangedCard';
import JournalDraftImportanceChangedCard from '../ActivityCardGroup/JournalDraftImportanceChangedCard/JournalDraftImportanceChangedCard';
import JournalDraftCreatedCard from '../ActivityCardGroup/JournalDraftCreatedCard/JournalDraftCreatedCard';
import JournalImportanceChangedCard from '../ActivityCardGroup/JournalImportanceChangedCard/JournalImportanceChangedCard';
import JournalDraftChangedCard from '../ActivityCardGroup/JournalDraftChangedCard/JournalDraftChangedCard';
import JournalDraftApprovedCard from '../ActivityCardGroup/JournalDraftApprovedCard/JournalDraftApprovedCard';
import JournalDraftDeletedCard from '../ActivityCardGroup/JournalDraftDeletedCard/JournalDraftDeletedCard';
import JournalCreatedCard from '../ActivityCardGroup/JournalCreatedCard/JournalCreatedCard';
import JournalChangedCard from '../ActivityCardGroup/JournalChangedCard/JournalChangedCard';
import JournalDeletedCard from '../ActivityCardGroup/JournalDeletedCard/JournalDeletedCard';
import JournalNotesCreatedCard from '../ActivityCardGroup/JournalNotesCreatedCard/JournalNotesCreatedCard';
import JournalNotesChangedCard from '../ActivityCardGroup/JournalNotesChangedCard/JournalNotesChangedCard';
import JournalNotesDeletedCard from '../ActivityCardGroup/JournalNotesDeletedCard/JournalNotesDeletedCard';
import JournalDocumentCreatedCard from '../ActivityCardGroup/JournalDocumentCreatedCard/JournalDocumentCreatedCard';
import JournalDocumentChangedCard from '../ActivityCardGroup/JournalDocumentChangedCard/JournalDocumentChangedCard';
import JournalDocumentDeletedCard from '../ActivityCardGroup/JournalDocumentDeletedCard/JournalDocumentDeletedCard';
import JournalTagsChangedCard from '../ActivityCardGroup/JournalTagsChangedCard/JournalTagsChangedCard';
import JournalOwnerShipChangedCard from '../ActivityCardGroup/JournalOwnerShipChangedCard/JournalOwnerShipChangedCard';
import JournalDraftOwnerShipChangedCard from '../ActivityCardGroup/JournalDraftOwnerShipChangedCard/JournalDraftOwnerShipChangedCard';
import CategoryCreatedCard from '../ActivityCardGroup/CategoryCreatedCard/CategoryCreatedCard';
import CategoryChangedCard from '../ActivityCardGroup/CategoryChangedCard/CategoryChangedCard';
import CategoryImportantChangedCard from '../ActivityCardGroup/CategoryImportantChangedCard/CategoryImportantChangedCard';
import UnitCreatedCard from '../ActivityCardGroup/UnitCreatedCard/UnitCreatedCard';
import UnitChangedCard from '../ActivityCardGroup/UnitChangedCard/UnitChangedCard';
import UnitImportantChangedCard from '../ActivityCardGroup/UnitImportantChangedCard/UnitImportantChangedCard';
import HSNSACChangedCard from '../ActivityCardGroup/HSNSACChangedCard/HSNSACChangedCard';
import HSNSACCreatedCard from '../ActivityCardGroup/HSNSACCreatedCard/HSNSACCreatedCard';
import LedgerCreatedCard from '../ActivityCardGroup/LedgerCreatedCard/LedgerCreatedCard';
import LedgerChangedCard from '../ActivityCardGroup/LedgerChangedCard/LedgerChangedCard';
import LedgerImportanceChangedCard from '../ActivityCardGroup/LedgerImportanceChangedCard/LedgerImportanceChangedCard';
import LedgerActiveStatusChangedCard from '../ActivityCardGroup/LedgerActiveStatusChangedCard/LedgerActiveStatusChangedCard';
import HSNSACImportanceChangedCard from '../ActivityCardGroup/HSNSACImportanceChangedCard/HSNSACImportanceChangedCard';
import LedgerHeadCreatedCard from '../ActivityCardGroup/LedgerHeadCreatedCard/LedgerHeadCreatedCard';
import LedgerHeadChangedCard from '../ActivityCardGroup/LedgerHeadChangedCard/LedgerHeadChangedCard';
import LedgerHeadImportanceChangedCard from '../ActivityCardGroup/LedgerHeadImportanceChangedCard/LedgerHeadImportanceChangedCard';
import BranchDynamicFormCreatedCard from '../ActivityCardGroup/BranchDynamicFormCreatedCard/BranchDynamicFormCreatedCard';
import BranchDynamicFormChangedCard from '../ActivityCardGroup/BranchDynamicFormChangedCard/BranchDynamicFormChangedCard';
import CustomerDynamicFormCreatedCard from '../ActivityCardGroup/CustomerDynamicFormCreatedCard/CustomerDynamicFormCreatedCard';
import CustomerDynamicFormChangedCard from '../ActivityCardGroup/CustomerDynamicFormChangedCard/CustomerDynamicFormChangedCard';
import VendorDynamicFormCreatedCard from '../ActivityCardGroup/VendorDynamicFormCreatedCard/VendorDynamicFormCreatedCard';
import VendorDynamicFormChangedCard from '../ActivityCardGroup/VendorDynamicFormChangedCard/VendorDynamicFormCreatedCard';
import EmployeeDynamicFormCreatedCard from '../ActivityCardGroup/EmployeeDynamicFormCreatedCard/EmployeeDynamicFormCreatedCard';
import EmployeeDynamicFormChangedCard from '../ActivityCardGroup/EmployeeDynamicFormChangedCard/EmployeeDynamicFormChangedCard';
import ProductDraftCreatedCard from '../ActivityCardGroup/ProductDraftCreatedCard/ProductDraftCreatedCard';
import ProductDraftChangedCard from '../ActivityCardGroup/ProductDraftChangedCard/ProductDraftChangedCard';
import ProductDraftStatusChangedCard from '../ActivityCardGroup/ProductDraftStatusChangedCard/ProductDraftStatusChangedCard';
import ProductDraftApprovedCard from '../ActivityCardGroup/ProductDraftApprovedCard/ProductDraftApprovedCard';
import ProductCreatedCard from '../ActivityCardGroup/ProductCreatedCard/ProductCreatedCard';
import ProductChangedCard from '../ActivityCardGroup/ProductChangedCard/ProductChangedCard';
import ProductDocumentCreatedCard from '../ActivityCardGroup/ProductDocumentCreatedCard/ProductDocumentCreatedCard';
import ProductDocumentChangedCard from '../ActivityCardGroup/ProductDocumentChangedCard/ProductDocumentChangedCard';
import ProductDocumentDeletedCard from '../ActivityCardGroup/ProductDocumentDeletedCard/ProductDocumentDeletedCard';
import ProductNotesCreatedCard from '../ActivityCardGroup/ProductNotesCreatedCard/ProductNotesCreatedCard';
import ProductNotesChangedCard from '../ActivityCardGroup/ProductNotesChangedCard/ProductNotesChangedCard';
import ProductNotesDeletedCard from '../ActivityCardGroup/ProductNotesDeletedCard/ProductNotesDeletedCard';
import LedgerOpeningBalanceChangedCard from '../ActivityCardGroup/LedgerOpeningBalanceChangedCard/LedgerOpeningBalanceChangedCard';
import LedgerOpeningBillsUpdatedCard from '../ActivityCardGroup/LedgerOpeningBillsUpdatedCard/LedgerOpeningBillsUpdatedCard';
import CustomerQuickCreatedCard from '../ActivityCardGroup/CustomerQuickCreatedCard/CustomerQuickCreatedCard';
import VendorQuickCreatedCard from '../ActivityCardGroup/VendorQuickCreatedCard/VendorQuickCreatedCard';
import TagsCreatedCard from '../ActivityCardGroup/TagsCreatedCard/TagsCreatedCard';


// Define the registry as a Map for better type safety, or use a plain object
const ActivityCardRegistry: Record<string, React.FC<{ activity: any }>> = {

  // CUSTOMER
  'CUSTOMER_DRAFT_CREATED': CustomerDraftCreatedCard,
  'CUSTOMER_DRAFT_CHANGED': CustomerDraftChangedCard,
  'CUSTOMER_ACTIVE_STATUS_CHANGED': CustomerActiveStatusChangedCard,
  'CUSTOMER_DRAFT_STATUS_CHANGED': CustomerDraftStatusChangedCard,
  'CUSTOMER_DRAFT_IMPORTANCE_CHANGED': CustomerDraftImportanceChangedCard,
  'CUSTOMER_DRAFT_OWNERSHIP_CHANGED': CustomerDraftOwnerShipChangedCard,
  'CUSTOMER_NOTES_CREATED': CustomerNotesCreatedCard,
  'CUSTOMER_NOTES_CHANGED': CustomerNotesChangedCard,
  'CUSTOMER_NOTES_DELETED': CustomerNotesDeletedCard,
  'CUSTOMER_DOCUMENTS_CREATED': CustomerDocumentCreatedCard,
  'CUSTOMER_DOCUMENTS_CHANGED': CustomerDocumentChangedCard,
  'CUSTOMER_DOCUMENTS_DELETED': CustomerDocumentDeletedCard,
  'CUSTOMER_DRAFT_NOTES_ADDED': CustomerDraftNotesAddedCard,
  'CUSTOMER_DRAFT_NOTES_CHANGED': CustomerDraftNotesChangedCard,
  'CUSTOMER_DRAFT_NOTES_DELETED': CustomerDraftNotesDeletedCard,
  'CUSTOMER_DRAFT_DOCUMENTS_ADDED': CustomerDraftDocumentAddedCard,
  'CUSTOMER_DRAFT_DOCUMENTS_CHANGED': CustomerDraftDocumentChangedCard,
  'CUSTOMER_DRAFT_DOCUMENTS_DELETED': CustomerDraftDocumentDeletedCard,
  'CUSTOMER_TAGS_ADDED': CustomerTagsAddedCard,
  'CUSTOMER_TAGS_CHANGED': CustomerTagsChangedCard,
  'CUSTOMER_DRAFT_TAGS_ADDED': CustomerDraftTagsAddedCard,
  'CUSTOMER_DRAFT_TAGS_REMOVED': CustomerDraftTagsRemovedCard,
  'CUSTOMER_OWNERSHIP_CHANGED': CustomerOwnerShipChangedCard,
  'CUSTOMER_DRAFT_APPROVED': CustomerDraftApprovedCard,
  'CUSTOMER_CREATED': CustomerCreatedCard,
  'CUSTOMER_QUICK_CREATED': CustomerQuickCreatedCard,
  'CUSTOMER_CHANGED': CustomerChangedCard,
  'CUSTOMER_IMPORTANCE_CHANGED': CustomerImportanceChangedCard,

  // VENDOR
  'VENDOR_DRAFT_IMPORTANCE_CHANGED': VendorDraftImportanceChangedCard,
  'VENDOR_IMPORTANCE_CHANGED': VendorImportanceChangedCard,
  'VENDOR_ACTIVE_STATUS_CHANGED': VendorActiveStatusChangedCard,
  'VENDOR_DRAFT_CREATED': VendorDraftCreatedCard,
  'VENDOR_DRAFT_CHANGED': VendorDraftChangedCard,
  'VENDOR_DRAFT_OWNERSHIP_CHANGED': VendorDraftOwnerShipChangedCard,
  'VENDOR_OWNERSHIP_CHANGED': VendorOwnerShipChangedCard,
  'VENDOR_APPROVED': VendorApprovedCard,
  'VENDOR_DRAFT_STATUS_CHANGED': VendorDraftStatusChangedCard,
  'VENDOR_DRAFT_APPROVED': VendorDraftApprovedCard,
  'VENDOR_CREATED': VendorCreatedCard,
  'VENDOR_QUICK_CREATED': VendorQuickCreatedCard,
  'VENDOR_CHANGED': VendorChangedCard,
  'VENDOR_NOTES_CREATED': VendorNotesCreatedCard,
  'VENDOR_NOTES_CHANGED': VendorNotesChangedCard,
  'VENDOR_NOTES_DELETED': VendorNotesDeletedCard,
  'VENDOR_DRAFT_NOTES_ADDED': VendorDraftNotesAddedCard,
  'VENDOR_DRAFT_NOTES_CHANGED': VendorDraftNotesChangedCard,
  'VENDOR_DRAFT_NOTES_DELETED': VendorDraftNotesDeletedCard,
  'VENDOR_DOCUMENTS_CREATED': VendorDocumentsCreatedCard,
  'VENDOR_DOCUMENTS_CHANGED': VendorDocumentsChangedCard,
  'VENDOR_DOCUMENTS_DELETED': VendorDocumentsDeletedCard,

  'VENDOR_DRAFT_DOCUMENTS_ADDED': VendorDraftDocumentAddedCard,
  'VENDOR_DRAFT_DOCUMENTS_CHANGED': VendorDraftDocumentChangedCard,
  'VENDOR_DRAFT_DOCUMENTS_DELETED': VendorDraftDocumentDeletedCard,
  'VENDOR_DRAFT_TAGS_ADDED': VendorDraftTagsAddedCard,
  'VENDOR_DRAFT_TAGS_REMOVED': VendorDraftTagsRemovedCard,
  'VENDOR_TAGS_CHANGED': VendorTagsChangedCard,


  //BRANCH
  'BRANCH_ACTIVE_STATUS_CHANGED': BranchActiveStatusChangedCard,
  'BRANCH_CHANGED': BranchChangedCard,
  'BRANCH_CREATED': BranchCreatedCard,
  'BRANCH_IMPORTANCE_CHANGED': BranchImportanceChangedCard,
  'BRANCH_OWNERSHIP_CHANGED': BranchOwnerShipChangedCard,
  'BRANCH_DRAFT_CHANGED': BranchDraftChangedCard,
  'BRANCH_DRAFT_APPROVED': BranchDraftApprovedCard,
  'BRANCH_DRAFT_CREATED': BranchDraftCreatedCard,
  'BRANCH_DRAFT_IMPORTANCE_CHANGED': BranchDraftImportanceChangedCard,
  'BRANCH_DRAFT_STATUS_CHANGED': BranchDraftStatusChangedCard,
  'BRANCH_DRAFT_OWNERSHIP_CHANGED': BranchDraftOwnerShipChangedCard,
  'BRANCH_NOTES_CREATED': BranchNotesCreatedCard,
  'BRANCH_NOTES_CHANGED': BranchNotesChangedCard,
  'BRANCH_NOTES_DELETED': BranchNotesDeletedCard,
  'BRANCH_DOCUMENTS_CREATED': BranchDocumentCreatedCard,
  'BRANCH_DOCUMENTS_CHANGED': BranchDocumentChangedCard,
  'BRANCH_DOCUMENTS_DELETED': BranchDocumentDeletedCard,
  'BRANCH_DRAFT_NOTES_ADDED': BranchDraftNotesAddedCard,
  'BRANCH_DRAFT_NOTES_CHANGED': BranchDraftNotesChangedCard,
  'BRANCH_DRAFT_NOTES_DELETED': BranchDraftNotesDeletedCard,
  'BRANCH_DRAFT_DOCUMENTS_ADDED': BranchDraftDocumentAddedCard,
  'BRANCH_DRAFT_DOCUMENTS_CHANGED': BranchDraftDocumentChangedCard,
  'BRANCH_DRAFT_DOCUMENTS_DELETED': BranchDraftDocumentDeletedCard,
  'BRANCH_DRAFT_TAGS_ADDED': BranchDraftTagsAddedCard,
  'BRANCH_DRAFT_TAGS_REMOVED': BranchDraftTagsRemovedCard,
  'BRANCH_TAGS_CHANGED': BranchTagsChangedCard,

  // Employee 
  'EMPLOYEE_ACTIVE_STATUS_CHANGED': EmployeeActiveStatusChangedCard,
  'EMPLOYEE_NOTES_CREATED': EmployeeNotesCreatedCard,
  'EMPLOYEE_NOTES_CHANGED': EmployeeNotesChangedCard,
  'EMPLOYEE_NOTES_DELETED': EmployeeNotesDeletedCard,
  'EMPLOYEE_DOCUMENTS_CREATED': EmployeeDocumentCreatedCard,
  'EMPLOYEE_DOCUMENTS_CHANGED': EmployeeDocumentChangedCard,
  'EMPLOYEE_DOCUMENTS_DELETED': EmployeeDocumentDeletedCard,
  'EMPLOYEE_TAGS_ADDED': EmployeeTagsAddedCard,
  'EMPLOYEE_TAGS_CHANGED': EmployeeTagsChangedCard,
  'EMPLOYEE_OWNERSHIP_CHANGED': EmployeeOwnerShipChangedCard,
  'EMPLOYEE_CREATED': EmployeeCreatedCard,
  'EMPLOYEE_CHANGED': EmployeeChangedCard,
  'EMPLOYEE_IMPORTANCE_CHANGED': EmployeeImportanceChangedCard,
  'EMPLOYEE_DRAFT_CREATED': EmployeeDraftCreatedCard,
  'EMPLOYEE_DRAFT_CHANGED': EmployeeDraftChangedCard,
  'EMPLOYEE_DRAFT_STATUS_CHANGED': EmployeeDraftStatusChangedCard,
  'EMPLOYEE_DRAFT_IMPORTANCE_CHANGED': EmployeeDraftImportanceChangedCard,
  'EMPLOYEE_DRAFT_OWNERSHIP_CHANGED': EmployeeDraftOwnerShipChangedCard,
  'EMPLOYEE_DRAFT_APPROVED': EmployeeDraftApprovedCard,

  // Department & Designation
  'DEPARTMENT_CREATED': DepartmentCreatedCard,
  'DEPARTMENT_CHANGED': DepartmentChangedCard,
  'DESIGNATION_CREATED': DesignationCreatedCard,
  'DESIGNATION_CHANGED': DesignationChangedCard,

  // Journal 
  'JOURNAL_DRAFT_IMPORTANCE_CHANGED': JournalDraftImportanceChangedCard,
  'JOURNAL_DRAFT_CREATED': JournalDraftCreatedCard,
  'JOURNAL_IMPORTANCE_CHANGED': JournalImportanceChangedCard,
  'JOURNAL_DRAFT_CHANGED': JournalDraftChangedCard,
  'JOURNAL_DRAFT_APPROVED': JournalDraftApprovedCard,
  'JOURNAL_DRAFT_DELETED': JournalDraftDeletedCard,
  'JOURNAL_CREATED': JournalCreatedCard,
  'JOURNAL_CHANGED': JournalChangedCard,
  'JOURNAL_DELETED': JournalDeletedCard,
  'JOURNAL_NOTES_CREATED': JournalNotesCreatedCard,
  'JOURNAL_NOTES_CHANGED': JournalNotesChangedCard,
  'JOURNAL_NOTES_DELETED': JournalNotesDeletedCard,
  'JOURNAL_DOCUMENTS_CREATED': JournalDocumentCreatedCard,
  'JOURNAL_DOCUMENTS_CHANGED': JournalDocumentChangedCard,
  'JOURNAL_DOCUMENTS_DELETED': JournalDocumentDeletedCard,
  'JOURNAL_TAGS_CHANGED': JournalTagsChangedCard,
  'JOURNAL_OWNERSHIP_CHANGED': JournalOwnerShipChangedCard,
  'JOURNAL_DRAFT_OWNERSHIP_CHANGED': JournalDraftOwnerShipChangedCard,

  // Category
  'CATEGORY_CREATED': CategoryCreatedCard,
  'CATEGORY_CHANGED': CategoryChangedCard,
  'CATEGORY_IMPORTANCE_CHANGED': CategoryImportantChangedCard,

  // Unit 
  'UNIT_CREATED': UnitCreatedCard,
  'UNIT_CHANGED': UnitChangedCard,
  'UNIT_IMPORTANCE_CHANGED': UnitImportantChangedCard,

  // HSN_SAC
  'HSN_SAC_CREATED': HSNSACCreatedCard,
  'HSN_SAC_CHANGED': HSNSACChangedCard,
  'HSN_SAC_IMPORTANCE_CHANGED': HSNSACImportanceChangedCard,


  //Ledger
  'LEDGER_CREATED': LedgerCreatedCard,
  'LEDGER_CHANGED': LedgerChangedCard,
  'LEDGER_IMPORTANCE_CHANGED': LedgerImportanceChangedCard,
  'LEDGER_ACTIVE_STATUS_CHANGED': LedgerActiveStatusChangedCard,
  'LEDGER_OPENING_BALANCE_CHANGED': LedgerOpeningBalanceChangedCard,
  'LEDGER_OPENING_BILLS_UPDATED': LedgerOpeningBillsUpdatedCard,


  // Ledger Head

  'LEDGER_HEAD_CREATED': LedgerHeadCreatedCard,
  'LEDGER_HEAD_CHANGED': LedgerHeadChangedCard,
  'LEDGER_HEAD_IMPORTANCE_CHANGED': LedgerHeadImportanceChangedCard,
  'LEDGER_HEAD_ACTIVE_STATUS_CHANGED': LedgerActiveStatusChangedCard,

  // Dynamic forms 
  'BRANCH_DYNAMIC_FORM_CREATED': BranchDynamicFormCreatedCard,
  'BRANCH_DYNAMIC_FORM_CHANGED': BranchDynamicFormChangedCard,
  'CUSTOMER_DYNAMIC_FORM_CREATED': CustomerDynamicFormCreatedCard,
  'CUSTOMER_DYNAMIC_FORM_CHANGED': CustomerDynamicFormChangedCard,
  'VENDOR_DYNAMIC_FORM_CREATED': VendorDynamicFormCreatedCard,
  'VENDOR_DYNAMIC_FORM_CHANGED': VendorDynamicFormChangedCard,
  'EMPLOYEE_DYNAMIC_FORM_CREATED': EmployeeDynamicFormCreatedCard,
  'EMPLOYEE_DYNAMIC_FORM_CHANGED': EmployeeDynamicFormChangedCard,

  // Product
  'PRODUCT_DRAFT_CREATED': ProductDraftCreatedCard,
  'PRODUCT_DRAFT_CHANGED': ProductDraftChangedCard,
  'PRODUCT_DRAFT_STATUS_CHANGED': ProductDraftStatusChangedCard,
  'PRODUCT_DRAFT_APPROVED': ProductDraftApprovedCard,
  'PRODUCT_CREATED': ProductCreatedCard,
  'PRODUCT_CHANGED': ProductChangedCard,
  'PRODUCT_DOCUMENTS_CREATED': ProductDocumentCreatedCard,
  'PRODUCT_DOCUMENTS_CHANGED': ProductDocumentChangedCard,
  'PRODUCT_DOCUMENTS_DELETED': ProductDocumentDeletedCard,
  'PRODUCT_NOTES_CREATED': ProductNotesCreatedCard,
  'PRODUCT_NOTES_CHANGED': ProductNotesChangedCard,
  'PRODUCT_NOTES_DELETED': ProductNotesDeletedCard,








  'TAG_CREATED': TagsCreatedCard,
  'SIGN_IN': SignInCard,
  'FIRST_TIME_RESET_PASSWORD': FirstTimeResetPasswordCard,
  'FORGOT_PASSWORD': ForgetPasswordCard,
  'TRIAL_ACTIVATED': TrialActivatedCard,
  'ENTERPRISE_CREATED': EnterprisedCreatedCard,

  // System User
  'SYSTEM_USER_CREATED': SystemUserCreatedCard,
  'SYSTEM_USER_CHANGED': SystemUserChangedCard,
  'SYSTEM_USER_IMPORTANCE_CHANGED': SystemUserImportanceChangedCard,
  'SYSTEM_USER_ACTIVE_STATUS_CHANGED': SystemUserActiveStatusChangedCard
};

// Fallback for unregistered types
export const getCardComponent = (eventType: string): React.FC<{ activity: any }> => {
  return ActivityCardRegistry[eventType.toUpperCase()] || ActivityCommonCard
};