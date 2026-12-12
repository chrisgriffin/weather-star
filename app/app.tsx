import { BroadcastFrame } from "../components/broadcast-frame"
import { Clock } from "./clock"
import { CurrentConditionsPanel } from "./screens/current-conditions"
import { Stage } from "./stage"
import { resolveLocation } from "./weather/location"
import { useCurrentConditions } from "./weather/use-current-conditions"

const locate = () =>
  resolveLocation(window.location.search, navigator.geolocation)

/** The Current Conditions screen, in the broadcast frame, for the located place. */
export function App() {
  const state = useCurrentConditions(locate)
  const conditions = state.status === "ready" ? state.conditions : null
  return (
    <Stage>
      <BroadcastFrame
        logo={
          <>
            Your
            <br />
            Logo
            <br />
            Here
          </>
        }
        title="Current"
        subtitle="Conditions"
        clock={<Clock timeZone={conditions?.timeZone} />}
        ticker={
          <span>
            {conditions
              ? `Conditions at ${conditions.place}`
              : "Local forecast"}
          </span>
        }
      >
        <CurrentConditionsPanel state={state} />
      </BroadcastFrame>
    </Stage>
  )
}
