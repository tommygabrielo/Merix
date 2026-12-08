import { useId, type InputHTMLAttributes } from "react";

// Champ à libellé flottant. Le libellé suit l'input pour que le CSS puisse l'animer.
export function Champ({ label, ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  const id = useId();
  return (
    <div className="champ">
      <input id={id} {...props} placeholder=" " />
      <label htmlFor={id}>{label}</label>
    </div>
  );
}

// Interrupteur : une case à cocher présentée comme un toggle.
export function Toggle({ label, ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="toggle">
      <span>{label}</span>
      <input {...props} type="checkbox" role="switch" />
    </label>
  );
}
