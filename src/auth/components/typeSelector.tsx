//import { Button } from "@/components/ui/button";

interface UserSelectorProps {
  user: 1 | 2;
  setUser: (user: 1 | 2 ) => void;
}

export function UserSelector({ user, setUser }: UserSelectorProps) {
  return (
    <div className="relative grid w-full grid-cols-2 rounded-xl bg-[#F5EFE6] p-1.5">
      {/* Fondo naranja que se desliza suavemente */}
      <div
        className={`absolute top-1.5 bottom-1.5 left-1.5 w-[calc(50%-6px)] rounded-lg bg-[#A84B21] shadow-sm transition-transform duration-300 ease-out ${
          user === 2 ? "translate-x-full" : "translate-x-0"
        }`}
      />

      <button
        type="button"
        onClick={() => setUser(1)}
        className={`relative z-10 h-10 cursor-pointer rounded-lg text-sm font-medium transition-colors duration-500 ${
          user === 1 ? "text-white" : "text-[#25372E] hover:text-[#A84B21]"
        }`}
      >
        Soy Cliente
      </button>

      <button
        type="button"
        onClick={() => setUser(2)}
        className={`relative z-10 h-10 cursor-pointer rounded-lg text-sm font-medium transition-colors duration-500 ${
          user === 2 ? "text-white" : "text-[#25372E] hover:text-[#A84B21]"
        }`}
      >
        Soy Equipo Médico
      </button>
    </div>
  );
}
