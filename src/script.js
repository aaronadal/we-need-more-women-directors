import './style/style.scss'

import data from "./directing.data.json";
import { init as initPeople } from "./people";
import { init as initTimeline } from "./timeline";
import { init as initCredits } from "./credits";

initPeople(data);
initTimeline(data);
initCredits(data);
