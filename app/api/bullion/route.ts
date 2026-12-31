const BULLION_API = "https://api.dharun.dev/v1/bullion";

export async function GET() {
  try {
    const response = await fetch(BULLION_API, {
      next: { revalidate: 900 },
    });

    if (!response.ok) {
      return Response.json(
        { error: "Unable to fetch bullion rates" },
        { status: 502 }
      );
    }

    const data = await response.json();

    return Response.json(data);
  } catch {
    return Response.json(
      { error: "Bullion service is temporarily unavailable" },
      { status: 502 }
    );
  }
}
