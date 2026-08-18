// -----------------------------------------------------------------------
// facilityService — hospitals, shelters, and relief centers shown as
// context markers on the Active Rescue operational map.
//
// Frontend-only for this MVP, structured as records a real facilities
// API would return. Coordinates are demo values around the Jamshedpur
// area used elsewhere in the app's mock data.
// -----------------------------------------------------------------------

function delay(ms = 200) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const FACILITIES = [
  { id: "HOSP-01", type: "hospital", name: "MGM Medical College Hospital", latitude: 22.7925, longitude: 86.1844 },
  { id: "HOSP-02", type: "hospital", name: "TMH Jamshedpur", latitude: 22.8020, longitude: 86.1950 },
  { id: "SHEL-01", type: "shelter", name: "Govt. School Shelter, Kuarmunda", latitude: 22.8110, longitude: 86.2100 },
  { id: "REL-01", type: "relief", name: "Relief Distribution Point, Mango", latitude: 22.8090, longitude: 86.2010 },
];

const facilityService = {
  async getFacilities() {
    await delay();
    return FACILITIES;
  },
};

export default facilityService;
