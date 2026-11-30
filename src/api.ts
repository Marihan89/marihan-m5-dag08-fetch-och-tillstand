import type { Ratt, Vader, FetchFn } from './typer'

// Dag 8: riktiga nätanrop med fetch.
// Alla funktioner tar emot fetchFn (som standard den riktiga fetch). I testerna skickar vi in en
// falsk fetch, så att testerna inte behöver internet.

// 1. Hämta JSON från en url.
//    - Anropa fetchFn(url).
//    - Går själva anropet fel (inget nät): kasta new Error("Kunde inte nå servern. Kontrollera din anslutning.")
//    - Svarar servern med fel (svar.ok är false): kasta new Error(`Servern svarade ${svar.status}`)
//    - Annars: returnera await svar.json().
//    Tips: fetch kastar INTE fel för 404 eller 500. Du måste själv kolla svar.ok.
export async function hamtaJson(
    url: string,
    fetchFn: FetchFn = fetch
): Promise<unknown> {
    // TODO
    let errCode: number
    let err: Error = new Error()
    let response
    try {
        response = await fetchFn(url)
    } catch {
        throw new Error('Kunde inte nå servern. Kontrollera din anslutning.')
    }
    if (!response.ok) {
        errCode = response.status
        err.message = `Servern svarade ${errCode}`
        throw err.message
    }
    return response.json()
}

// 2. Hämta menyn från "data/meny.json" med hamtaJson.
//    Är svaret inte en array: kasta new Error("Menyn hade ett oväntat format").
export async function hamtaMeny(fetchFn: FetchFn = fetch): Promise<Ratt[]> {
    // TODO
    let response

    response = await hamtaJson('data/meny.json', fetchFn)
    if (!Array.isArray(response)) {
        throw new Error('Menyn hade ett oväntat format')
    }
    return response as Ratt[]
}

// 3. Hämta aktuellt väder från Open-Meteo.
//    Url: https://api.open-meteo.com/v1/forecast?latitude=LAT&longitude=LON&current=temperature_2m,weather_code,wind_speed_10m&timezone=auto
//    Svaret har data.current med temperature_2m, wind_speed_10m och weather_code.
//    Returnera { temperatur, vindhastighet, kod }.
//    Saknas data.current: kasta new Error("Oväntat svar från väder-API:et").

export interface WeatherDetails {
    current: {
        temperature_2m: number
        wind_speed_10m: number
        weather_code: number
    }
}

export async function hamtaVader(
    lat: number,
    lon: number,
    fetchFn: FetchFn = fetch
): Promise<Vader> {
    // TODO
    let weatherDetails: WeatherDetails
    let url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,wind_speed_10m&timezone=auto`
    let response = (await hamtaJson(url, fetchFn)) as WeatherDetails
    if (!response?.current) {
        throw new Error('Oväntat svar från väder-API:et')
    }
    return {
        temperatur: response.current.temperature_2m,
        vindhastighet: response.current.wind_speed_10m,
        kod: response.current.weather_code
    }
}

// 4. Översätt en väderkod (WMO) till svensk text:
//    0 "klart", 1-3 "mest klart eller molnigt", 45 och 48 "dimma", 51-57 "duggregn",
//    61-67 "regn", 71-77 "snö", 80-82 "regnskurar", 85-86 "snöbyar", 95-99 "åska".
//    Allt annat: "okänt väder".
export function tolkaVaderkod(kod: number): string {
    // TODO
    // const weatherRanges = [
    //     { min: 0, max: 0, description: 'klart' },
    //     { min: 1, max: 3, description: 'mest klart eller molnigt' },
    //     { min: 45, max: 45, description: 'dimma' },
    //     { min: 48, max: 48, description: 'dimma' },
    //     { min: 51, max: 57, description: 'duggregn' },
    //     { min: 61, max: 67, description: 'regn' },
    //     { min: 71, max: 77, description: 'snö' },
    //     { min: 80, max: 82, description: 'regnskurar' },
    //     { min: 85, max: 86, description: 'snöbyar' },
    //     { min: 95, max: 95, description: 'snöbyar' }
    // ]

    if (kod === 0) return 'klart'
    else if (1 <= kod && kod <= 3) return 'mest klart eller molnigt'
    else if (kod === 45 || kod === 48) return 'dimma'
    else if (51 <= kod && kod <= 57) return 'duggregn'
    else if (61 <= kod && kod <= 67) return 'regn'
    else if (71 <= kod && kod <= 77) return 'snö'
    else if (80 <= kod && kod <= 82) return 'regnskurar'
    else if (85 <= kod && kod <= 86) return 'snöbyar'
    else if (95 <= kod && kod <= 99) return 'åska'
    else return 'okänt väder'
}
