

const statusOptions = [
  { value: 'APPROVED', label: 'APPROVED' },
  { value: 'DRAFT', label: 'DRAFT' },
  { value: 'PENDING_FOR_APPROVAL', label: 'PENDING FOR APPROVAL' },
  { value: 'LOOKING_FOR_MORE', label: 'LOOKING FOR MORE' },
  { value: 'REJECTED', label: 'REJECTED' },
  { value: 'CANCELLED', label: 'CANCELLED' },
];

export function getStatusLabel(value: string): string {
  const option = statusOptions.find(opt => opt.value === value);
  return option ? option.label : value; // fallback to value if not found
}