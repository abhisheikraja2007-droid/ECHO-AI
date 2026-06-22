'use client'

import { useMemo } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Calendar, MapPin, BookOpen, Star, User } from 'lucide-react'

export default function TimelineClient({ initialEvents }: { initialEvents: any[] }) {
  
  // Sort and parse dates
  const sortedEvents = useMemo(() => {
    return initialEvents.map(ev => {
      let props = {}
      try { props = JSON.parse(ev.props) } catch (e) {}
      
      let dateStr = (props as any).date || (props as any).birth_year || (props as any).years || 'Unknown'
      // Try to extract a simple year for sorting
      let year = 9999
      const match = String(dateStr).match(/\d{4}/)
      if (match) year = parseInt(match[0])
        
      return { ...ev, parsedProps: props, dateStr, year }
    }).sort((a, b) => a.year - b.year)
  }, [initialEvents])

  const getIcon = (type: string) => {
    switch (type) {
      case 'Person': return <User className="w-5 h-5 text-blue-500" />
      case 'Location': return <MapPin className="w-5 h-5 text-purple-500" />
      case 'Lesson': return <BookOpen className="w-5 h-5 text-emerald-500" />
      case 'Achievement': return <Star className="w-5 h-5 text-yellow-500" />
      default: return <Calendar className="w-5 h-5 text-orange-500" />
    }
  }

  return (
    <div className="relative">
      
      {sortedEvents.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-zinc-800 rounded-xl text-zinc-500">
          No dated events found in the knowledge graph.
        </div>
      ) : (
        <div className="space-y-8 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-zinc-800 before:to-transparent">
          
          {sortedEvents.map((event, index) => (
            <div key={event.id} className={`relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active`}>
              
              {/* Icon / Marker */}
              <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-zinc-950 bg-zinc-900 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">
                {getIcon(event.type)}
              </div>
              
              {/* Content Card */}
              <Card className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] bg-zinc-900/50 hover:bg-zinc-900 border-zinc-800 transition-colors">
                <CardContent className="p-5 flex flex-col gap-2">
                  <div className="flex justify-between items-start mb-1">
                    <span className="font-bold text-emerald-500 text-lg">{event.dateStr}</span>
                    <Badge variant="outline" className="bg-zinc-950 text-zinc-400 border-zinc-800">
                      {event.type}
                    </Badge>
                  </div>
                  
                  <h3 className="text-xl font-bold text-white">{event.name}</h3>
                  
                  {event.parsedProps.description && (
                    <p className="text-zinc-400 text-sm mt-1 leading-relaxed">
                      {event.parsedProps.description}
                    </p>
                  )}
                </CardContent>
              </Card>
              
            </div>
          ))}
          
        </div>
      )}
      
    </div>
  )
}
