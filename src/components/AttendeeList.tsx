// Katılımcı tablosu: her satırda check-in butonu veya check-in saati, check-in yapılmamışsa iptal butonu bulunur.
import { cancelRegistrationAction, checkInAction } from "@/app/actions";
import { formatTime } from "@/lib/format";
import type { Registration } from "@/lib/types";
import { CancelRegistrationButton } from "./CancelRegistrationButton";

export function AttendeeList({
  registrations,
}: {
  registrations: Registration[];
}) {
  if (registrations.length === 0) {
    return <p className="muted">Henüz kayıtlı katılımcı yok.</p>;
  }

  return (
    <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>Ad soyad</th>
            <th>E-posta</th>
            <th>Check-in</th>
            <th>İptal</th>
          </tr>
        </thead>
        <tbody>
          {registrations.map((registration) => (
            <tr key={registration.id}>
              <td>{registration.fullName}</td>
              <td>{registration.email}</td>
              <td>
                <CheckInCell registration={registration} />
              </td>
              <td>
                {!registration.checkedInAt && (
                  <CancelRegistrationButton
                    action={cancelRegistrationAction.bind(
                      null,
                      registration.eventId,
                      registration.id,
                    )}
                    fullName={registration.fullName}
                  />
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CheckInCell({ registration }: { registration: Registration }) {
  const { id, eventId, checkedInAt } = registration;
  if (checkedInAt) return formatTime(checkedInAt);

  return (
    <form action={checkInAction.bind(null, eventId, id)}>
      <button className="button">Check-in yap</button>
    </form>
  );
}
