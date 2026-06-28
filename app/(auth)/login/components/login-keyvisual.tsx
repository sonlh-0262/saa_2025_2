import Image from "next/image";

// mm:662:14388 — keyvisual group (abstract colorful waves background)
// mm:662:14390 — Cover gradient overlay (bottom to top fade to #00101A)
// mm:662:14392 — Rectangle 57 gradient overlay (left solid, right transparent)
export function LoginKeyvisual() {
  return (
    <>
      {/* mm:662:14388 — colorful waves image, positioned to fill the screen */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-0 overflow-hidden"
        style={{ top: "2px" }}
      >
        {/* mm:662:14389 */}
        <Image
          src="/login/keyvisual.png"
          alt=""
          fill
          style={{
            objectFit: "cover",
            objectPosition: "center",
          }}
          priority
        />
      </div>

      {/* mm:662:14392 — left-side dark gradient (horizontal: left solid, right transparent) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-[1]"
        style={{
          background:
            "linear-gradient(90deg, #00101A 0%, #00101A 25.41%, rgba(0, 16, 26, 0.00) 100%)",
        }}
      />

      {/* mm:662:14390 — bottom gradient overlay (vertical: bottom solid, top transparent) */}
      <div
        aria-hidden="true"
        className="absolute z-[1]"
        style={{
          left: 0,
          right: 0,
          top: "138px",
          bottom: 0,
          background:
            "linear-gradient(0deg, #00101A 22.48%, rgba(0, 19, 32, 0.00) 51.74%)",
        }}
      />
    </>
  );
}
