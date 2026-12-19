// Kaydı iptal eden buton. Kayıt kalıcı silindiği için önce onay ister.
"use client";

export function CancelRegistrationButton({
  action,
  fullName,
}: {
  action: () => Promise<void>;
  fullName: string;
}) {
  return (
    <form
      action={action}
      onSubmit={(event) => {
        const message = `${fullName} adlı katılımcının kaydı kalıcı olarak silinecek. Emin misiniz?`;
        if (!window.confirm(message)) event.preventDefault();
      }}
    >
      <button className="button button-danger">İptal et</button>
    </form>
  );
}
