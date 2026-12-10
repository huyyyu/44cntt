import { Users } from 'lucide-react';
import { TeamMember } from '../types';
import { SafeImage } from './SafeImage';
import { ScrollReveal } from './ScrollReveal';

interface TeamViewProps {
  teamMembers: TeamMember[];
}

function MemberCard({ member }: { member: TeamMember }) {
  return (
    <article className="group bg-[#FFFDF5] border border-[#A9D88B]/80 rounded-2xl overflow-hidden flex flex-col h-full shadow-[0_2px_10px_rgba(49,86,60,0.05)] transition-all duration-200 ease-out hover:-translate-y-1.5 hover:bg-[#07834D] hover:border-[#07834D] hover:shadow-[0_14px_30px_rgba(7,131,77,0.24)]">
      <div className="aspect-square w-full bg-black overflow-hidden border-b border-[#A9D88B]/50 group-hover:border-[#A9D88B]/70 transition-colors duration-200">
        <SafeImage
          src={member.imageUrl}
          alt={`Ảnh thành viên ${member.name}`}
          className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.06]"
        />
      </div>

      <div className="p-4 sm:p-5 text-center space-y-1 flex-1 flex flex-col justify-center">
        <h3 className="text-[16px] font-bold text-[#31563C] group-hover:text-[#FFF9E7] leading-snug transition-colors duration-200">
          {member.name}
        </h3>
        <p className="text-[14px] font-semibold text-[#07834D] group-hover:text-[#A9D88B] leading-snug transition-colors duration-200">
          {member.className}
        </p>
        <p className="text-[13.5px] text-[#31563C]/85 group-hover:text-[#FFF9E7]/90 leading-snug transition-colors duration-200">
          {member.faculty}
        </p>
      </div>
    </article>
  );
}

export function TeamView({ teamMembers }: TeamViewProps) {
  const topRowMembers = teamMembers.slice(0, 4);
  const bottomRowMembers = teamMembers.slice(4);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12 pb-6 space-y-10 pointer-events-auto">
      {/* Header */}
      <ScrollReveal>
        <header className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#A9D88B]/30 border border-[#A9D88B] text-[#07834D] text-xs font-semibold">
            <Users className="w-3.5 h-3.5" />
            <span>Nhóm phát triển USEATIFY · ULIS</span>
          </div>

          <div className="flex items-center justify-center gap-3.5 sm:gap-5">
            <span className="h-[2.5px] w-10 sm:w-14 bg-[#07834D] rounded-full shrink-0" />
            <h1 className="text-2xl sm:text-[30px] font-extrabold text-[#31563C] tracking-tight">
              Đội Ngũ
            </h1>
            <span className="h-[2.5px] w-10 sm:w-14 bg-[#07834D] rounded-full shrink-0" />
          </div>

          <p className="text-[15px] text-[#31563C]/85 leading-relaxed">
            Bảy thành viên cùng xây dựng và vận hành hệ thống tra cứu chỗ ngồi Homies dành cho
            sinh viên Trường Đại học Ngoại ngữ - ĐHQGHN.
          </p>
        </header>
      </ScrollReveal>

      {/* 7-Member Harmonious Layout: 4 on top row, 3 centered on bottom row with identical card width */}
      <section aria-label="Danh sách 7 thành viên đội ngũ" className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {topRowMembers.map((member, index) => (
            <ScrollReveal key={member.id} delayMs={index * 70} className="h-full">
              <MemberCard member={member} />
            </ScrollReveal>
          ))}
        </div>

        {bottomRowMembers.length > 0 && (
          <div className="flex flex-wrap justify-center gap-5">
            {bottomRowMembers.map((member, index) => (
              <ScrollReveal
                key={member.id}
                delayMs={(topRowMembers.length + index) * 70}
                className="w-full sm:w-[calc((100%-1.25rem)/2)] lg:w-[calc((100%-3.75rem)/4)]"
              >
                <MemberCard member={member} />
              </ScrollReveal>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
