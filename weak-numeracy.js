// The follow-up questions use new scenarios. The published 50-question key stays unchanged.
function choice(id, n, skill, question, right, wrong, explanation, table) {
  const distinct = [...new Set(wrong.map(String))].filter(x=>x!==String(right));
  const answer = (id+n)%4;
  distinct.splice(answer,0,String(right));
  return {skill,question,options:distinct.slice(0,4),answer,explanation,table};
}
const gcd=(a,b)=>b ? gcd(b,a%b) : a;
const fraction=(a,b)=>a/gcd(a,b)+'/'+b/gcd(a,b);

export function numericExercise(id,n) {
  const v=n+1;
  const item=(...values)=>choice(id,n,...values);
  const quantity=(skill,question,result,unit,step,explanation,table) => {
    const value=x=>String(x)+unit;
    return item(skill,question,value(result),[result+step,result-step,result+2*step].map(value),explanation,table);
  };
  switch(id) {
    case 1: {
      const piece=3+v;
      return quantity('Ratio parts','A lab orders red and white switches in the ratio 4 to 7. It buys '+3*piece+' more white switches than red. How many red switches does it buy?',4*piece,'',piece,
        'The difference is 7 − 4 = 3 parts. Each part is '+3*piece+' ÷ 3 = '+piece+' switches, so the red count is 4 × '+piece+' = '+4*piece+'.');
    }
    case 2: {
      const speed=4*(6+v), distance=speed*1.25;
      return quantity('Average speed','A cyclist covers '+distance+' km in 1 hour and 15 minutes. What is the average speed?',speed,' km/h',4,
        'Convert 15 minutes to 0.25 hours. Divide '+distance+' km by 1.25 hours to get '+speed+' km/h.');
    }
    case 3: {
      const mean=18+v;
      return quantity('Arithmetic mean','Five readings have a mean of '+mean+'. Four readings are '+[mean-4,mean-1,mean+2,mean+5].join(', ')+'. What is the fifth?',mean-2,'',2,
        'All five readings must sum to 5 × '+mean+' = '+5*mean+'. The four known readings total '+(4*mean+2)+', leaving '+(mean-2)+'.');
    }
    case 4: {
      const price=200+80*v, fee=20+v, discount=price/4;
      return quantity('Discount and final price','A sensor listed at ₹'+price+' has a 25% discount. Delivery costs another ₹'+fee+'. What is the total bill in rupees?',price-discount+fee,'',fee,
        'One quarter of ₹'+price+' is ₹'+discount+'. Subtract the discount and add delivery: '+price+' − '+discount+' + '+fee+' = ₹'+(price-discount+fee)+'.');
    }
    case 5: {
      const k=2+v;
      return quantity('Combined work rates','One server processes a job in '+3*k+' minutes. A second server takes '+6*k+' minutes for a job of the same size. If they can share the work at constant rates, how long does one job take?',2*k,' min',k,
        'In '+6*k+' minutes the first server could complete 2 jobs and the second 1. Their joint rate is 3 jobs per '+6*k+' minutes, or one job in '+2*k+' minutes.');
    }
    case 6: {
      const orange=2+v, purple=4, teal=3+v, all=orange+purple+teal, wanted=orange+purple;
      return item('Probability from counts','A pouch holds '+orange+' orange, 4 purple and '+teal+' teal tokens. One is drawn uniformly at random. What is the probability of orange or purple?',
        fraction(wanted,all),[fraction(orange,all),fraction(purple+teal,all),fraction(teal,all)],'There are '+wanted+' favourable tokens among '+all+' equally likely tokens. Reduce '+wanted+'/'+all+' to '+fraction(wanted,all)+'.');
    }
    case 7: {
      const principal=1000+500*v, interest=principal*12/100;
      return quantity('Simple interest','A club lends ₹'+principal+' at 8% simple interest per year for 18 months. How much interest, in rupees, will it earn?',interest,'',20,
        'Eighteen months is 1.5 years. Interest = '+principal+' × 0.08 × 1.5 = ₹'+interest+'.');
    }
    case 8: {
      const width=5+v, length=width+3, perimeter=2*(width+length);
      return quantity('Perimeter and area','A rectangular display has perimeter '+perimeter+' cm. Its length exceeds its width by 3 cm. What is its area?',width*length,' cm²',width,
        'Half the perimeter is '+(width+length)+' cm. Remove the 3 cm difference and halve the rest to get width '+width+' cm. Area = '+width+' × '+length+' = '+width*length+' cm².');
    }
    case 9: {
      const k=2+v;
      return quantity('Repeating cycles and LCM','Two beeps first sound together. One repeats every '+3*k+' seconds and one every '+4*k+' seconds. After how many seconds will they next coincide?',12*k,' s',k,
        'The intervals are '+k+' × 3 and '+k+' × 4. Since 3 and 4 are coprime, their least common multiple is '+k+' × 12 = '+12*k+' seconds.');
    }
    case 10: {
      const m=12+2*v;
      return quantity('Median of a list','Six recorded lap times were '+[m+2,m-6,m+6,m-2,m+8,m-4].join(', ')+' seconds. Find the median.',m,' s',2,
        'In order the middle two values are '+(m-2)+' and '+(m+2)+'. For an even number of observations, average that pair to get '+m+' seconds.');
    }
    case 11: {
      const cost=20*(5+v), percent=10+5*v, sell=cost*(100+percent)/100;
      return quantity('Profit relative to cost','A component bought for ₹'+cost+' sells for ₹'+sell+'. What is its profit as a percentage of cost?',percent,'%',5,
        'Profit is ₹'+(sell-cost)+'. Divide by the original cost and multiply by 100: ('+(sell-cost)+' ÷ '+cost+') × 100 = '+percent+'%.');
    }
    case 12: {
      const mb=2*(2+v);
      return quantity('Unit conversion and rate','A file of '+mb+' MB transfers at 250 kB per second. Use 1 MB = 1,000 kB. How long does the transfer take?',mb*4,' s',4,
        mb+' MB = '+mb*1000+' kB. Time = '+mb*1000+' ÷ 250 = '+mb*4+' seconds.');
    }
    case 13: {
      const cap=8*(5+v), added=cap*3/8;
      return quantity('Finding the whole from a fraction','Adding '+added+' litres raises a container from one-quarter full to five-eighths full. What is its capacity?',cap,' L',8,
        'The rise is 5/8 − 2/8 = 3/8 of the whole. Capacity = '+added+' × 8 ÷ 3 = '+cap+' litres.');
    }
    case 14: {
      const size=4+v, ways=size*(size-1);
      return quantity('Ordered arrangements','A committee has '+size+' members. One person must be chair and a different person secretary. How many assignments are possible?',ways,'',size-1,
        'There are '+size+' choices for chair and '+(size-1)+' remaining choices for secretary. Multiplying gives '+ways+' assignments.');
    }
    case 15: {
      const length=12*(5+v);
      return quantity('Fractions of a total','A '+length+'-minute class spends one-quarter of the whole class on review and one-sixth on a demonstration. How many minutes remain?',length*7/12,' min',length/12,
        'The remaining fraction is 1 − 3/12 − 2/12 = 7/12. Multiply '+length+' by 7/12 to get '+length*7/12+' minutes.');
    }
    default: throw new RangeError('Unknown quantitative exercise');
  }
}

export function dataExercise(id,n) {
  const v=n+1;
  const item=(...values)=>choice(id,n,...values);
  const table=(caption,headers,rows)=>({caption,headers,rows});
  const number=(skill,question,result,step,explanation,exhibit,suffix='')=>
    item(skill,question,result+suffix,[result-step,result+step,result+2*step].map(x=>x+suffix),explanation,exhibit);
  const labels=['Alpha','Beta','Gamma','Delta'];
  switch(id) {
    case 41: {
      const rotate=n%4;
      const specs=[[5+v,4+v],[3+v,1+v],[4+v,2+v],[6+v,v+2]];
      const ordered=specs.map((r,i)=>[labels[(i+rotate)%4],...r]);
      const rows=ordered.slice(rotate).concat(ordered.slice(0,rotate));
      return item('Comparing rates in tables','Which team completed the greatest fraction of assigned tasks?',ordered[0][0],ordered.slice(1).map(r=>r[0]),
        'Divide completed by assigned. In row order the fractions are '+rows.map(r=>r[2]+'/'+r[1]).join(', ')+'. The highest is '+ordered[0][2]+'/'+ordered[0][1]+' for '+ordered[0][0]+'.',
        table('Team task report '+v,['Team','Assigned','Completed'],rows));
    }
    case 42: {
      const rows=[['Mon',20+3*v,18+2*v],['Tue',22+3*v,19+2*v],['Wed',25+4*v,23+3*v]];
      return number('Summing differences in tables','How many borrowed devices in total were still to be returned at the end of their respective daily sessions?',7+3*v,2,
        'Subtract returns from loans within each session, then add: '+(2+v)+' + '+(3+v)+' + '+(2+v)+' = '+(7+3*v)+' devices.',
        table('Loans and same-session returns',['Day','Borrowed','Returned'],rows));
    }
    case 43: case 44: {
      const start=100+3*v, used=[5+v,9+v,12+2*v], labels=['Morning','Midday','Evening'];
      const rows=labels.map((x,i)=>{const before=start+used.slice(0,i).reduce((a,b)=>a+b,0);return [x,before,before+used[i]];});
      const exhibit=table('Cumulative copy counter, day '+v,['Session','Opening','Closing'],rows);
      if (id===43) return number('Total from cumulative readings','How many copies were made from morning opening to evening closing?',26+4*v,3,
        'The readings are cumulative. Subtract the first opening value from the last closing value: '+rows[2][2]+' − '+start+' = '+(26+4*v)+'.',exhibit);
      return number('Comparing interval changes','By how many copies did the busiest session exceed the quietest session?',7+v,2,
        'Copies made per session are '+used.join(', ')+'. The largest minus the smallest is '+used[2]+' − '+used[0]+' = '+(7+v)+'.',exhibit);
    }
    case 45: {
      const rows=[['Mon',v+1,9-v],['Tue',v+4,6-v],['Wed',v+1,9-v]];
      return number('Proportion of a table total','What percentage of all responses shown came online?',20+10*v,5,
        'Online responses total '+(6+3*v)+'; all responses total 30. Divide and multiply by 100: '+(6+3*v)+'/30 × 100 = '+(20+10*v)+'%.',
        table('How students responded, week '+v,['Day','Online','On paper'],rows),'%');
    }
    case 46: {
      const cols=labels.slice(0,3);
      const rows=cols.map((_,i)=>[cols[(i+n)%3],12+v+i,12+v+i+[2,5,-1][i]]);
      return item('Comparing differences in tables','Which team’s week-two submissions exceed its week-one submissions by the most?',rows[1][0],[rows[0][0],rows[2][0],'All three equally'],
        'Subtract week one from week two for each team. The changes in row order are +2, +5, −1. The largest rise is for '+rows[1][0]+'.',
        table('Weekly submissions, cohort '+v,['Team','Week one','Week two'],rows));
    }
    case 47: {
      const first=20*(v+1), percent=5*(v+1), end=first*(100+percent)/100;
      return number('Percentage change in tables','What is the percentage increase in new registrations from April to June?',percent,5,
        'The change is '+(end-first)+'. Divide that change by the April value '+first+' and multiply by 100 to get '+percent+'%.',
        table('New registrations',['Month','Registrations'],[['April',first],['May',first+v],['June',end]]),'%');
    }
    case 48: {
      const mid=20+2*v, counts=[mid-4,mid+1,mid+3];
      return number('Averaging a table column','What is the mean daily number of completed repairs?',mid,2,
        'Add '+counts.join(' + ')+' and divide the total '+(3*mid)+' by 3. The daily mean is '+mid+' repairs.',
        table('Repairs finished',['Day','Repairs'],['Mon','Tue','Wed'].map((day,i)=>[day,counts[i]])));
    }
    case 49: case 50: {
      const rows=[['A',2+v,6],['B',3+v,4],['C',4+v,3]], amounts=rows.map(r=>r[1]*r[2]);
      const exhibit=table('Component trays, shipment '+v,['Type','Trays','Components per tray'],rows);
      if(id===49) return number('Weighted totals in tables','How many components are in the entire shipment?',amounts.reduce((a,b)=>a+b),3,
        'Multiply trays by components per tray for each type and add the results: '+amounts.join(' + ')+' = '+amounts.reduce((a,b)=>a+b)+'.',exhibit);
      return number('Comparing weighted totals','How many more components are there of type A than of type B?',2*v,1,
        'Type A has '+rows[0][1]+' × 6 = '+amounts[0]+'. Type B has '+rows[1][1]+' × 4 = '+amounts[1]+'. The difference is '+(amounts[0]-amounts[1])+'.',exhibit);
    }
    default: throw new RangeError('Unknown data exercise');
  }
}
