import { useEffect, useState } from 'react'
import { supabase } from '../services/supabaseClient'

function PartsDashboard() {
  const [parts, setParts] = useState([])
  const [filteredParts, setFilteredParts] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [planes, setPlanes] = useState([])
  const [selectedPlaneReg, setSelectedPlaneReg] = useState('')
  const [newHrs, setNewHrs] = useState('')
  const [newCycles, setNewCycles] = useState('')
  const [planeError, setPlaneError] = useState(null)

  useEffect(() => {
    fetchParts()
    fetchPlanes()
  }, [])

  useEffect(() => {
    const filtered = parts.filter(
      (part) =>
        (part.serial_no + '').toLowerCase().includes(search.toLowerCase()) ||
        (part.pt_dsc + '').toLowerCase().includes(search.toLowerCase())
    )
    setFilteredParts(filtered)
  }, [search, parts])

  const fetchParts = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('Parts Status')
      .select(`
        serial_no,
        pt_dsc,
        pt_no,
        position,
        adsn,
        part_hrs,
        cycle_sn,
        dis_intvl,
        oh_intvl,
        cycle_soh,
        dis_remain,
        oh_remain
      `)

    if (error) {
      console.error('Error fetching parts:', error)
      setError('Could not load parts: ' + error.message)
    } else {
      setParts(data)
      setFilteredParts(data)
    }

    setLoading(false)
  }

  const fetchPlanes = async () => {
    const { data, error } = await supabase
      .from('Plane')
      .select('plane_reg')

    if (error) {
      console.error('Error fetching planes:', error)
    } else {
      setPlanes(data)
    }
  }

  const handleUpdatePlane = async () => {
    console.log('Attempting update with:', {
      selectedPlaneReg,
      newHrs,
      newCycles
    })

    if (!selectedPlaneReg || newHrs === '' || newCycles === '') {
      setPlaneError('Please fill in all fields.')
      return
    }

    const hrs = parseFloat(newHrs)
    const cycles = parseFloat(newCycles)

    if (isNaN(hrs) || isNaN(cycles)) {
      setPlaneError('Flight hours and cycles must be valid numbers.')
      return
    }

    const { data: planeData, error: planeErrorUpdate } = await supabase
      .from('Plane')
      .update({
        flight_hours: hrs,
        flight_cycles: cycles
      })
      .eq('plane_reg', selectedPlaneReg)
      .select()

    console.log('Plane update response:', planeData, planeErrorUpdate)

    if (planeErrorUpdate) {
      console.error('Error updating plane:', planeErrorUpdate)
      setPlaneError('Failed to update plane info.')
      return
    }

    if (!planeData || planeData.length === 0) {
      setPlaneError('No plane matched that registration.')
      return
    }

    const { data: partsData, error: partsError } = await supabase
      .from('Parts Status')
      .update({
        part_hrs: hrs,
        cycle_sn: cycles
      })
      .eq('acft_reg', selectedPlaneReg)
      .select()

    console.log('Parts update response:', partsData, partsError)

    if (partsError) {
      console.error('Error updating parts:', partsError)
      setPlaneError('Plane updated, but failed to update parts.')
    } else if (!partsData || partsData.length === 0) {
      setPlaneError('Plane updated, but no parts matched this aircraft.')
    } else {
      setPlaneError(null)
      alert('Plane and parts updated successfully!')
      fetchParts()
    }
  }

  return (
    <div style={{ padding: '20px', backgroundColor: '#8B0000', minHeight: '100vh', color: 'white' }}>
      <header style={{ textAlign: 'center', marginBottom: '30px' }}>
        <h1>Aircraft Maintenance & Tracking System</h1>
        <p>Powered by IAC</p>
      </header>

      {/* PLANE UPDATE SECTION */}
      <section style={{ marginBottom: '40px' }}>
        <h3>Update Plane Flight Hours & Cycles</h3>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <select
            value={selectedPlaneReg}
            onChange={(e) => setSelectedPlaneReg(e.target.value)}
            style={{ padding: '10px', borderRadius: '4px', flex: '1' }}
          >
            <option value="">Select Aircraft</option>
            {planes.map((plane) => (
              <option key={plane.plane_reg} value={plane.plane_reg}>
                {plane.plane_reg}
              </option>
            ))}
          </select>
          <input
            type="number"
            placeholder="Flight Hours"
            value={newHrs}
            onChange={(e) => setNewHrs(e.target.value)}
            style={{ padding: '10px', borderRadius: '4px', flex: '1' }}
          />
          <input
            type="number"
            placeholder="Flight Cycles"
            value={newCycles}
            onChange={(e) => setNewCycles(e.target.value)}
            style={{ padding: '10px', borderRadius: '4px', flex: '1' }}
          />
          <button
            onClick={handleUpdatePlane}
            style={{
              padding: '10px 20px',
              backgroundColor: '#AA0000',
              border: 'none',
              borderRadius: '4px',
              color: 'white',
              cursor: 'pointer'
            }}
          >
            Update
          </button>
        </div>
        {planeError && <p style={{ color: 'salmon', marginTop: '10px' }}>{planeError}</p>}
      </section>

      {/* SEARCH BAR */}
      <div style={{ marginBottom: '20px' }}>
        <input
          type="text"
          placeholder="Search by Serial No or Description"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            padding: '10px',
            width: '100%',
            borderRadius: '4px',
            border: '1px solid #ccc',
            fontSize: '16px'
          }}
        />
      </div>

      {/* PARTS TABLE */}
      {error && <p style={{ color: 'salmon' }}>{error}</p>}

      {loading ? (
        <p>Loading parts...</p>
      ) : filteredParts.length === 0 ? (
        <p>No parts found.</p>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              backgroundColor: '#600000'
            }}
          >
            <thead>
              <tr style={{ backgroundColor: '#400000' }}>
                <th>Serial No</th>
                <th>Part Description</th>
                <th>Part No</th>
                <th>Position</th>
                <th>ADs/n</th>
                <th>Part Hrs</th>
                <th>Cycle Since New</th>
                <th>Discard Interval</th>
                <th>Overhaul Interval</th>
                <th>Cycle Since OH</th>
                <th>Discard Remaining</th>
                <th>OH Remaining</th>
              </tr>
            </thead>
            <tbody>
              {filteredParts.map((part) => (
                <tr key={part.serial_no}>
                  <td>{part.serial_no || '-'}</td>
                  <td>{part.pt_dsc || '-'}</td>
                  <td>{part.pt_no || '-'}</td>
                  <td>{part.position || '-'}</td>
                  <td>{part.adsn || '-'}</td>
                  <td>{part.part_hrs || '-'}</td>
                  <td>{part.cycle_sn || '-'}</td>
                  <td>{part.dis_intvl || '-'}</td>
                  <td>{part.oh_intvl || '-'}</td>
                  <td>{part.cycle_soh || '-'}</td>
                  <td>{part.dis_remain || '-'}</td>
                  <td>{part.oh_remain || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default PartsDashboard
