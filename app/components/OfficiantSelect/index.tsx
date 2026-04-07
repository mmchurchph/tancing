import { OfficiantDocument } from '@/types/officiant';

interface OfficiantSelectProps {
  officiants: OfficiantDocument[];
  selected: string;
  setOfficiant: (value: string) => void;
  callback?: () => void;
}

export const OfficiantSelect = ({
  officiants,
  selected,
  setOfficiant,
  callback,
}: OfficiantSelectProps) => {
  return (
    <select
      value={selected}
      onChange={e => {
        setOfficiant(e.target.value);
        callback?.();
      }}>
      {officiants.map((officiant) => (
        <option key={officiant.officiantId} value={officiant.officiantId}>
          {officiant.lastName}, {officiant.firstName} {officiant.middleName}
        </option>
      ))}
    </select>
  );
};
