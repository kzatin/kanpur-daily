export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    const metal = searchParams.get("metal") || "gold";
    const purity = searchParams.get("purity") || "999";
    const days = searchParams.get("days") || "30";

    const allowedMetals = ["gold", "silver"];
    const allowedPurities = ["999", "995", "916", "750", "585"];

    if (
      !allowedMetals.includes(metal) ||
      !allowedPurities.includes(purity) ||
      !/^\d+$/.test(days) ||
      Number(days) < 1 ||
      Number(days) > 3650
    ) {
      return Response.json(
        { error: "Invalid history parameters" },
        { status: 400 }
      );
    }

    const apiUrl = new URL(
      "https://api.dharun.dev/v1/bullion/history"
    );

    apiUrl.searchParams.set("metal", metal);
    apiUrl.searchParams.set("purity", purity);
    apiUrl.searchParams.set("days", days);

    const response = await fetch(apiUrl.toString(), {
      next: { revalidate: 3600 },
    });

    if (!response.ok) {
      return Response.json(
        { error: "Unable to fetch price history" },
        { status: 502 }
      );
    }

    const result = await response.json();
    return Response.json(result);
  } catch {
    return Response.json(
      { error: "History service is temporarily unavailable" },
      { status: 502 }
    );
  }
}
